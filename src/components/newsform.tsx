/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { Article } from "@/db/schema";
import { useCurrentUser } from "@/hooks/auth";
import { AlertCircle, Calendar, Eye, FileText, Save, Tag, Upload, Video, X } from "lucide-react";
// import { X} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SyntheticEvent, useCallback, useEffect, useRef, useState } from "react";
import RichTextEditor from "./texteditor";
import uploadFile from "./UploadHelper";

type RichTextEditorHandle = {
  getContent: () => string;
  setContent?: (content: string) => void;
  reset?: () => void;
};

const NewsForm = () => {
  const user = useCurrentUser()
  const [formData, setformData] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    featuredImage: '',
    featuredImageAlt: '',
    videoUrl: '',
      authorName: user?.name || '',
    categoryId: '',
    tags: '',
    priority: 'Low',
    status: 'Draft',
    scheduledPublishDate: '',
    metaDescription: '',
    keywords: '',
    location: '',
    language: 'English',
  });

  const [summaryContent, setSummaryContent] = useState('');
  const summaryEditorRef = useRef<RichTextEditorHandle>(null);
  const contentEditorRef = useRef<RichTextEditorHandle>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [originalArticle, setOriginalArticle] = useState<Article | null>(null);
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  // Function to generate slug from title
  const generateSlug = useCallback((title: string) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters except spaces and hyphens
      .replace(/\s+/g, '-')     // Replace spaces with hyphens
      .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }, []);

  const handleInputChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;

    setformData(prev => {
      const newData = { ...prev, [name]: value };

      // Auto-generate slug when title changes (always, not just when not editing)
      if (name === 'title') {
        newData.slug = generateSlug(value);
      }

      return newData;
    });

    setError(null);
  }

  // Handle summary content change from rich text editor
  const handleSummaryChange = useCallback((content: string) => {
    setSummaryContent(content);
    setformData(prev => ({
      ...prev,
      summary: content
    }));
  }, []);
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (data.success) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };

    fetchCategories();
  }, []);
  useEffect(() => {
    const fetchArticle = async () => {
      if (editId) {
        try {
          const response = await fetch(`/api/articles?id=${editId}`);
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data.length > 0) {
              const article = data.data[0];
              setOriginalArticle(article);
              setIsEditing(true);

              // Pre-fill the form
              const formValues = {
                title: article.title || '',
                slug: article.slug || '',
                summary: article.summary || '',
                content: article.content || '',
                featuredImage: article.featuredImage || '',
                featuredImageAlt: article.featuredImageAlt || '',
                videoUrl: article.videoUrl || '',
                authorName: article.authorName || '',
                categoryId: article.categoryId || '',
                tags: Array.isArray(article.tags) ? article.tags.join(', ') : (article.tags || ''),
                priority: article.priority || 'Low',
                status: article.status || 'Draft',
                scheduledPublishDate: article.scheduledPublishDate || '',
                metaDescription: article.metaDescription || '',
                keywords: Array.isArray(article.keywords) ? article.keywords.join(', ') : (article.keywords || ''),
                location: article.location || '',
                language: article.language || 'English',
              };

              setformData(formValues);
              setSummaryContent(article.summary || '');

              // Set editor content with a slight delay to ensure editors are mounted
              setTimeout(() => {
                if (summaryEditorRef.current && summaryEditorRef.current.setContent) {
                  summaryEditorRef.current.setContent(article.summary || '');
                }
                if (contentEditorRef.current && contentEditorRef.current.setContent) {
                  contentEditorRef.current.setContent(article.content || '');
                }
              }, 200);
            }
          }
        } catch (error) {
          console.error("Error fetching article:", error);
          setError("Error loading article for editing");
        }
      }
    };

    fetchArticle();
  }, [editId]);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Get content from both editors
      let summaryContent = formData.summary;
      let articleContent = '';

      if (summaryEditorRef.current) {
        summaryContent = summaryEditorRef.current.getContent();
      }

      if (contentEditorRef.current) {
        articleContent = contentEditorRef.current.getContent();
      }

      // Validate required fields
      if (!formData.title.trim() || !articleContent.trim() || !formData.authorName.trim()) {
        setError("Title, content, and author name are required fields");
        setIsSubmitting(false);
        return;
      }

      // Validate slug generation
      if (!formData.slug.trim()) {
        setError("URL slug could not be generated. Please check your title.");
        setIsSubmitting(false);
        return;
      }

      // Prepare the data to send - convert strings to arrays for backend
      const submissionData = {
        ...formData,
        summary: summaryContent,
        content: articleContent,
        tags: formData.tags ? formData.tags.toLowerCase().split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        keywords: formData.keywords ? formData.keywords.split(',').map(keyword => keyword.trim()).filter(keyword => keyword) : [],
      };

      let url = `/api/articles`;
      let method = 'POST';

      if (isEditing && editId) {
        url = `/api/articles?id=${editId}`;
        method = 'PUT';
      }

      const queryParams = new URLSearchParams();
      if (user?.id && !isEditing) {
        queryParams.append('userId', user.id);
      }

      const finalUrl = isEditing ? url : `${url}?${queryParams.toString()}`;

      const res = await fetch(finalUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      // Handle response
      if (res.status === 401) {
        setError("Unauthorized: Please check your authentication and try again.");
        setIsSubmitting(false);
        return;
      }

      if (res.status === 500) {
        const errorData = await res.json();
        setError(`Server error: ${errorData.error || 'Please try again later.'}`);
        setIsSubmitting(false);
        return;
      }

      const data = await res.json();

      if (data.success) {
        alert(isEditing ? "Article updated successfully!" : "Article saved successfully!");

        if (!isEditing) {
          // Reset form after successful creation
          const resetFormData = {
            title: '',
            slug: '',
            summary: '',
            content: '',
            featuredImage: '',
            featuredImageAlt: '',
            videoUrl: '',
            authorName: '',
            categoryId: '',
            tags: '',
            priority: 'Low',
            status: 'Draft',
            scheduledPublishDate: '',
            metaDescription: '',
            keywords: '',
            location: '',
            language: 'English',
          };

          setformData(resetFormData);
          setSummaryContent('');

          // Clear editors
          if (summaryEditorRef.current && summaryEditorRef.current.reset) {
            summaryEditorRef.current.reset();
          }
          if (contentEditorRef.current && contentEditorRef.current.reset) {
            contentEditorRef.current.reset();
          }
        }
      } else {
        setError(data.error || `Error ${isEditing ? 'updating' : 'saving'} article`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      setError(`Error ${isEditing ? 'updating' : 'saving'} article. Please check the console for details.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const files = e.target.files;
  //   const file = files && files[0];
  //   if (file) {
  //     try {
  //       const uploadUrl = await uploadFile(file);
  //       setformData(prev => ({
  //         ...prev,
  //         featuredImage: uploadUrl.url
  //       }));
  //     } catch (error) {
  //       console.error("File upload error:", error);
  //       setError("Error uploading file. Please try again.");
  //     }
  //   }
  // };
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    const file = files && files[0];
    if (file) {
      try {
        // Create preview URL for immediate display
        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);

        const uploadUrl = await uploadFile(file);
        setformData(prev => ({
          ...prev,
          featuredImage: uploadUrl.url
        }));
      } catch (error) {
        console.error("File upload error:", error);
        setError("Error uploading file. Please try again.");
      }
    }
  };
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Modern Header with Gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-8 mb-8 overflow-hidden">
          <div className="absolute inset-0 bg-white/5 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">
                {isEditing ? 'Edit Article' : 'Create New Article'}
              </h1>
            </div>
            <p className="text-blue-100 text-lg">
              {isEditing ? 'Update your article with the latest changes' : 'Craft compelling stories that engage your audience'}
            </p>
            {isEditing && (
              <div className="mt-4 inline-flex items-center px-3 py-1 bg-emerald-500/20 text-emerald-100 rounded-full text-sm">
                <div className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse"></div>
                Editing Mode
              </div>
            )}
          </div>
          <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-indigo-400/20 rounded-full blur-xl"></div>
        </div>

        {/* Enhanced Error Message */}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-4 mb-8 shadow-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information - Fixed */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Basic Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Article Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 text-gray-800 placeholder-gray-400 hover:border-gray-300"
                  placeholder="Enter a captivating title for your article"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  URL Slug (Auto-generated)
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50/80 text-gray-600 placeholder-gray-400 cursor-not-allowed"
                  placeholder="URL slug will be auto-generated from title"
                  readOnly
                />
                <p className="text-xs text-gray-500 mt-1">
                  This URL slug is automatically generated from your title and cannot be edited manually
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Summary (150-200 characters)
                </label>
                <div className="border-2 border-gray-200 rounded-xl focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all duration-200 bg-white/80">
                  <RichTextEditor
                    ref={summaryEditorRef}
                  />
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="text-sm text-gray-500">
                    Brief overview of your article
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Content Section - Fixed */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Content</h2>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Article Content *
              </label>
              <div className="border-2 border-gray-200 rounded-xl focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all duration-200 bg-white/80">
                <RichTextEditor
                  ref={contentEditorRef}
                />
              </div>
            </div>
          </div>

          {/* Media Section - Unchanged */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Media & Assets</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Featured Image
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="featured-image"
                  />
                  <label
                    htmlFor="featured-image"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 cursor-pointer flex items-center transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <Upload className="w-4 h-4" />
                  </label>
                  {imagePreview && (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-16 h-16 object-cover rounded-lg border-2 border-white shadow-md"
                      />
                    </div>
                  )}

                  {formData.featuredImage && !imagePreview && (
                    <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-emerald-700">Image uploaded</span>
                    </div>
                  )}
                  {/* {formData.featuredImage && (
                    <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-emerald-700">Image uploaded</span>
                    </div>
                  )} */}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Image Alt Text
                </label>
                <input
                  type="text"
                  name="featuredImageAlt"
                  value={formData.featuredImageAlt}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="Describe your image for accessibility"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                  <Video className="w-4 h-4 mr-2 text-red-500" />
                  Video URL (YouTube, Vimeo)
                </label>
                <input
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            </div>
          </div>

          {/* Publishing Details - Unchanged */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Publishing Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Author Name *
                </label>
                <input
                  type="text"
                  name="authorName"
                  value={formData.authorName }
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="Enter author name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Category
                </label>
                {/* <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 appearance-none"
                >
                  <option value="">Select Category</option>
                  <option value="politics">Politics</option>
                  <option value="sports">Sports</option>
                  <option value="technology">Technology</option>
                  <option value="business">Business</option>
                  <option value="entertainment">Entertainment</option>
                </select> */}
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 appearance-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 appearance-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 appearance-none"
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {formData.status === 'SCHEDULED' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                    Scheduled Publish Date
                  </label>
                  <input
                    type="datetime-local"
                    name="scheduledPublishDate"
                    value={formData.scheduledPublishDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Tags & SEO - Unchanged */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6">SEO & Discovery</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                  <Tag className="w-4 h-4 mr-2 text-blue-500" />
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="politics, breaking news, economy"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Meta Description
                </label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80 resize-none"
                  placeholder="Write a compelling description for search engines"
                  maxLength={160}
                />
                <div className="flex justify-between items-center mt-2">
                  <div className="text-sm text-gray-500">
                    This appears in search results
                  </div>
                  <div className="text-sm font-medium text-gray-600">
                    {formData.metaDescription.length}/160 characters
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  SEO Keywords
                </label>
                <input
                  type="text"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="keyword1, keyword2, keyword3"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white/80"
                  placeholder="Geographic location"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons - Enhanced */}
          <div className="bg-gradient-to-r from-white/80 to-gray-50/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
            

              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-8 py-4 rounded-xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 shadow-xl font-medium ${isSubmitting
                    ? 'bg-gradient-to-r from-blue-400 to-indigo-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-2xl'
                  } text-white`}
              >
                <Save className="w-5 h-5 mr-2" />
                {isSubmitting ? (
                  <span className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Saving...
                  </span>
                ) : (
                  `${isEditing ? 'Update' : 'Save'} Article`
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewsForm;