/* eslint-disable @typescript-eslint/no-unused-vars*/
import React, { useState, useEffect } from "react";
import { Calendar, Eye, Heart, MessageCircle, Share2, MoreVertical, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Article = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featuredImage: string | null;
  authorName: string;
  authorId: string; // Add authorId
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  tags: string | string[];
  keywords: string | string[];
  categoryId: string | null;
  language: string;
  location: string;
  views?: number;
  likes?: number;
  shares?: number;
  comments?: number;
};

type Props = {
  currentUserId: string; // Now required
};

const AdminArticlesCards = ({ currentUserId }: Props) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const router = useRouter();
  // Fetch articles for the current user
  useEffect(() => {
    const fetchUserArticles = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/articles?status=true&userId=${currentUserId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch articles');
        }

        const data = await response.json();
        if (data.success) {
          setArticles(data.data);
        } else {
          throw new Error(data.error || 'Failed to fetch articles');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (currentUserId) {
      fetchUserArticles();
    }
  }, [currentUserId]);

  // Filter by status
  const filteredArticles = filter === "all"
    ? articles
    : articles.filter(article => article.status.toLowerCase() === filter);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "published": return "bg-green-100 text-green-800";
      case "draft": return "bg-yellow-100 text-yellow-800";
      case "pending": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-orange-100 text-orange-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };
  const handleEdit = (articleId: string) => {
    router.push(`/dashboard/admin/newsform?edit=${articleId}`);
  };
  const handlenew = () => {
    router.push(`/dashboard/admin/newsform`);
  };
  const getCategoryIcon = (category: string | null) => {
    if (!category) return "📰";
    switch (category.toLowerCase()) {
      case "politics": return "🏛️";
      case "sports": return "⚽";
      case "technology": return "💻";
      case "business": return "💼";
      default: return "📰";
    }
  };
  const handleDelete = async (articleId: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;

    try {
      const res = await fetch(`/api/articles?id=${articleId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        // Remove article from state (no need to refetch)
        setArticles((prev) => prev.filter((a) => a.id !== articleId));
      } else {
        alert(data.error || "Failed to delete article");
      }
    } catch (err) {
      alert("Error deleting article");
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading articles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error loading articles</h3>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Articles</h1>
           
      <button onClick={
        handlenew
      } className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 
  text-white px-5 py-2.5 rounded-full shadow-lg shadow-blue-300/50 
  flex items-center space-x-2 font-semibold tracking-wide 
  transition-all duration-300 hover:scale-105 hover:shadow-xl">
  
  <span className="bg-white/20 px-2 py-1 rounded-full text-xs">+</span>
  <span>Add New Article</span>
</button>


      </div>
          <p className="text-gray-600">Manage and track your published content</p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-blue-600">{articles.length}</div>
              <div className="text-sm text-gray-600">Total Articles</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-green-600">
                {articles.filter(a => a.status === "Published").length}
              </div>
              <div className="text-sm text-gray-600">Published</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-yellow-600">
                {articles.filter(a => a.status === "Draft").length}
              </div>
              <div className="text-sm text-gray-600">Drafts</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-purple-600">
                {articles.filter(a => a.status === "Pending").length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {["all", "published", "draft", "pending"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100 border"
                  }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No articles found</h3>
            <p className="text-gray-600">Start creating your first article to see it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <div key={article.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                {/* Article Image */}
                <div className="relative h-48 bg-gradient-to-br from-blue-100 to-purple-100 rounded-t-lg overflow-hidden">
                  {article.featuredImage ? (
                    <img
                      src={article.featuredImage}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-6xl opacity-50">
                        {getCategoryIcon(article.categoryId)}
                      </div>
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(article.status)}`}>
                      {article.status}
                    </span>
                  </div>

                  {/* Priority Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(article.priority)}`}>
                      {article.priority}
                    </span>
                  </div>

                  {/* Actions Menu */}
                  <div className="absolute bottom-3 right-3">
                    <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors">
                      <MoreVertical className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>
                </div>

                {/* Article Content */}
                <div className="p-4">
                  {/* Title */}
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 leading-tight">
                    {article.title}
                  </h3>

                  {/* Summary */}
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {article.summary}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center text-xs text-gray-500 mb-3">
                    <Calendar className="w-3 h-3 mr-1" />
                    <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                    {article.location && (
                      <>
                        <span className="mx-2">•</span>
                        <span>{article.location}</span>
                      </>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {(typeof article.tags === "string"
                      ? article.tags.split(",")
                      : article.tags
                    ).slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>

                  {/* Stats */}
                  {/* <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        <span>{article.views || 0}</span>
                      </div>
                      <div className="flex items-center">
                        <Heart className="w-4 h-4 mr-1" />
                        <span>{article.likes || 0}</span>
                      </div>
                      <div className="flex items-center">
                        <Share2 className="w-4 h-4 mr-1" />
                        <span>{article.shares || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      <span>{article.comments || 0}</span>
                    </div>
                  </div> */}

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(article.id)} disabled={article.status.toLowerCase() === "published"}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center
      ${article.status.toLowerCase() === "published"
                          ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(article.id)}
                      disabled={article.status.toLowerCase() === "published"}
                      className={`py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center
      ${article.status.toLowerCase() === "published"
                          ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                          : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminArticlesCards;