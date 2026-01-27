/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  Image as ImageIcon,
  Type,
  X,
  Upload
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/auth/useCurrentUser';

type Block = {
  id: string;
  type: string;
  heading: string;
  value?: any;
  content?: string;
  [key: string]: any;
};

type CaseStudy = {
  id: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  userId: string;
  serviceDomainId?: string;
  categoryId?: string;
  data: {
    blocks: Block[];
  };
  serviceDomain?: {
    id: string;
    name: string;
  };
  category?: {
    id: string;
    name: string;
  };
};

const EditCaseStudyPage = () => {
  const router = useRouter();
  const params = useParams();
  const user = useCurrentUser();
  const caseStudyId = params.id as string;

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<number>>(new Set([0]));

  useEffect(() => {
    if (!user || !caseStudyId) return;

    const fetchCaseStudy = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/case-studies/${caseStudyId}`);
        const result = await response.json();
        
        if (result.success) {
          setCaseStudy(result.data);
        } else {
          alert('Failed to load case study');
          router.push('/dashboard/user');
        }
      } catch (error) {
        console.error('Failed to fetch case study:', error);
        alert('Failed to load case study');
        router.push('/dashboard/user');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCaseStudy();
  }, [user, caseStudyId, router]);

  const handleSave = async () => {
    if (!caseStudy) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/case-studies/${caseStudyId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: caseStudy.data,
          status: caseStudy.status,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        alert('Case study saved successfully! ✅');
                router.push('/dashboard/user');

      } else {
        alert('Failed to save case study ❌');
      }
    } catch (error) {
      console.error('Failed to save case study:', error);
      alert('Failed to save case study ❌');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateBlock = (index: number, field: string, value: any) => {
    if (!caseStudy) return;

    const updatedBlocks = [...caseStudy.data.blocks];
    updatedBlocks[index] = {
      ...updatedBlocks[index],
      [field]: value,
    };

    setCaseStudy({
      ...caseStudy,
      data: {
        ...caseStudy.data,
        blocks: updatedBlocks,
      },
    });
  };

  const handleAddImageToArray = (blockIndex: number, imageUrl: string) => {
    if (!caseStudy) return;

    const block = caseStudy.data.blocks[blockIndex];
    const currentImages = Array.isArray(block.value) ? block.value : [];
    
    handleUpdateBlock(blockIndex, 'value', [...currentImages, imageUrl]);
  };

  const handleRemoveImageFromArray = (blockIndex: number, imageIndex: number) => {
    if (!caseStudy) return;

    const block = caseStudy.data.blocks[blockIndex];
    const currentImages = Array.isArray(block.value) ? block.value : [];
    
    handleUpdateBlock(
      blockIndex, 
      'value', 
      currentImages.filter((_, i) => i !== imageIndex)
    );
  };

  const handleAddBlock = () => {
    if (!caseStudy) return;

    const newBlock: Block = {
      id: crypto.randomUUID(),
      type: 'text',
      heading: 'New Section',
      value: '',
    };

    setCaseStudy({
      ...caseStudy,
      data: {
        ...caseStudy.data,
        blocks: [...caseStudy.data.blocks, newBlock],
      },
    });

    setExpandedBlocks(prev => new Set([...prev, caseStudy.data.blocks.length]));
  };

  const handleDeleteBlock = (index: number) => {
    if (!caseStudy) return;
    if (!confirm('Are you sure you want to delete this section?')) return;

    const updatedBlocks = caseStudy.data.blocks.filter((_, i) => i !== index);
    
    setCaseStudy({
      ...caseStudy,
      data: {
        ...caseStudy.data,
        blocks: updatedBlocks,
      },
    });

    setExpandedBlocks(prev => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  };

  const toggleBlockExpansion = (index: number) => {
    setExpandedBlocks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleStatusChange = (newStatus: string) => {
    if (!caseStudy) return;
    setCaseStudy({
      ...caseStudy,
      status: newStatus,
    });
  };

  const renderValueEditor = (block: Block, blockIndex: number) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Value
              </label>
              <input
                type="text"
                value={block.value || ''}
                onChange={(e) => handleUpdateBlock(blockIndex, 'value', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Enter text value..."
              />
            </div>
            
            {block.content !== undefined && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content
                </label>
                <textarea
                  value={block.content || ''}
                  onChange={(e) => handleUpdateBlock(blockIndex, 'content', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  placeholder="Enter additional content..."
                />
              </div>
            )}
          </div>
        );

      case 'images':
        const images = Array.isArray(block.value) ? block.value : [];
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Images ({images.length})
            </label>
            
            {/* Existing Images */}
            <div className="space-y-3 mb-4">
              {images.map((imageUrl, imgIndex) => (
                <div key={imgIndex} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <img 
                    src={imageUrl} 
                    alt={`Image ${imgIndex + 1}`}
                    className="w-20 h-20 object-cover rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80?text=Error';
                    }}
                  />
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => {
                      const updatedImages = [...images];
                      updatedImages[imgIndex] = e.target.value;
                      handleUpdateBlock(blockIndex, 'value', updatedImages);
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                    placeholder="Image URL..."
                  />
                  <button
                    onClick={() => handleRemoveImageFromArray(blockIndex, imgIndex)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Image */}
            <button
              onClick={() => {
                const newUrl = prompt('Enter image URL:');
                if (newUrl) {
                  handleAddImageToArray(blockIndex, newUrl);
                }
              }}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 group"
            >
              <div className="flex items-center justify-center gap-2 text-gray-600 group-hover:text-blue-600">
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add Image URL</span>
              </div>
            </button>
          </div>
        );

      default:
        // For unknown types, show JSON editor
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Value (JSON)
            </label>
            <textarea
              value={typeof block.value === 'object' ? JSON.stringify(block.value, null, 2) : String(block.value || '')}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  handleUpdateBlock(blockIndex, 'value', parsed);
                } catch (err) {
                  // If not valid JSON, treat as string
                  handleUpdateBlock(blockIndex, 'value', e.target.value);
                }
              }}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm resize-none"
              placeholder="Enter value..."
            />
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Case Study Not Found</h2>
          <button
            onClick={() => router.push('/dashboard/user/my-case-studies')}
            className="text-blue-600 hover:text-blue-700"
          >
            Go back to case studies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard/user/my-case-studies')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Edit Case Study</h1>
                <p className="text-sm text-gray-500">
                  {caseStudy.serviceDomain?.name} 
                  {caseStudy.category?.name && ` • ${caseStudy.category.name}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Status Dropdown */}
              <select
                value={caseStudy.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>

              {/* Save Button */}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Blocks */}
        <div className="space-y-4 mb-6">
          {caseStudy.data.blocks.map((block, index) => {
            const isExpanded = expandedBlocks.has(index);
            
            return (
              <div
                key={block.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Block Header */}
                <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {index + 1}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {block.type === 'text' && <Type className="w-4 h-4 text-gray-500" />}
                        {block.type === 'images' && <ImageIcon className="w-4 h-4 text-gray-500" />}
                        
                        <input
                          type="text"
                          value={block.heading}
                          onChange={(e) => handleUpdateBlock(index, 'heading', e.target.value)}
                          className="text-lg font-semibold text-gray-900 bg-transparent border-none outline-none focus:bg-white focus:px-2 focus:py-1 focus:rounded transition-all"
                          placeholder="Section heading..."
                        />
                      </div>

                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        {block.type}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleBlockExpansion(index)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-600" />
                        )}
                      </button>
                      
                      <button
                        onClick={() => handleDeleteBlock(index)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Block Content */}
                {isExpanded && (
                  <div className="p-6">
                    {/* Type Selector */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Block Type
                      </label>
                      <select
                        value={block.type}
                        onChange={(e) => handleUpdateBlock(index, 'type', e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                      >
                        <option value="text">Text</option>
                        <option value="images">Images</option>
                        <option value="video">Video</option>
                        <option value="list">List</option>
                        <option value="code">Code</option>
                      </select>
                    </div>

                    {/* Value Editor based on type */}
                    {renderValueEditor(block, index)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Block Button */}
        <button
          onClick={handleAddBlock}
          className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 group"
        >
          <div className="flex items-center justify-center gap-2 text-gray-600 group-hover:text-blue-600">
            <Plus className="w-5 h-5" />
            <span className="font-medium">Add New Section</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default EditCaseStudyPage;