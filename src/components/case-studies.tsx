
// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// 'use client';

// import React, { useState, useEffect } from 'react';
// import { Search, Filter, Plus, FileText, Calendar, X, Edit, Trash2, Eye } from 'lucide-react';
// import { useCurrentUser } from '@/hooks/auth/useCurrentUser';
// import { useRouter } from 'next/navigation';

// type CaseStudy = {
//   id: string;
//   status: string;
//   createdAt: string;
//   data: {
//     blocks: {
//       heading: string;
//     }[];
//   };
//   serviceDomain?: {
//     id: string;
//     name: string;
//   };
//   category?: {
//     id: string;
//     name: string;
//   };
// };


// const MyCaseStudiesPage = () => {
//   const user = useCurrentUser();
//   const router = useRouter();
//   const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [isLoading, setIsLoading] = useState(true);
//   const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const itemsPerPage = 4;

//   useEffect(() => {
//     if (!user) return;

//     const fetchCaseStudies = async () => {
//       setIsLoading(true);
//       try {
//         const response = await fetch(`/api/case-studies?key=${user.id}`);
//         const result = await response.json();
//         if (result.success) {
//           setCaseStudies(result.data);
//         }
//       } catch (error) {
//         console.error('Failed to fetch case studies:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchCaseStudies();
//   }, [user]);

//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <p className="text-lg text-gray-600">Unauthorized. Please log in.</p>
//       </div>
//     );
//   }

//   const filteredStudies = caseStudies.filter(study => {
//     const title = study.data?.blocks?.[0]?.heading?.toLowerCase() || '';
//     const domain = study.serviceDomain?.name?.toLowerCase() || '';
//     const category = study.category?.name?.toLowerCase() || '';
//     const query = searchQuery.toLowerCase();
    
//     return title.includes(query) || domain.includes(query) || category.includes(query);
//   });

//   const totalPages = Math.ceil(filteredStudies.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedStudies = filteredStudies.slice(startIndex, startIndex + itemsPerPage);

//   const StatusBadge = ({ status }: { status: string }) => (
//     <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
//       status === 'PUBLISHED' 
//         ? 'bg-green-100 text-green-700' 
//         : 'bg-orange-100 text-orange-700'
//     }`}>
//       {status}
//     </span>
//   );

//   const CaseStudyCard = ({ study }: { study: CaseStudy }) => {
//     const title = study.data?.blocks?.[0]?.heading || 'Untitled Case Study';
//     const sections = study.data?.blocks?.length || 0;
//     const createdDate = new Date(study.createdAt).toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     });

//     const tags = [
//       study.serviceDomain?.name,
//       study.category?.name
//     ].filter(Boolean);

//     const handleClick = () => {
//       setSelectedCaseStudy(study);
//       setIsModalOpen(true);
//     };

//     return (
//       <div 
//         className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer"
//         onClick={handleClick}
//       >
//         <div className="relative h-48 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 overflow-hidden flex items-center justify-center">
//           <div className="text-center p-6">
//             <h4 className="text-2xl font-bold text-gray-800">{title}</h4>
//           </div>
//         </div>
//         <div className="p-5">
//           <div className="flex items-start justify-between mb-3">
//             <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{title}</h3>
//             <StatusBadge status={study.status} />
//           </div>
//           <div className="flex flex-wrap gap-2 mb-4">
//             {tags.map((tag, idx) => (
//               <span key={idx} className="text-xs font-medium text-blue-600 uppercase tracking-wide">
//                 {tag}
//               </span>
//             ))}
//           </div>
//           <div className="flex items-center justify-between text-sm text-gray-500">
//             <div className="flex items-center gap-1">
//               <FileText size={16} />
//               <span>{sections} Sections</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <Calendar size={16} />
//               <span>Created: {createdDate}</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const NewCaseStudyCard = () => (
//     <div 
//       className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer border-2 border-dashed border-gray-300 hover:border-blue-400"
//       onClick={() => router.push('/dashboard/user/case-studies')}
//     >
//       <div className="h-full flex flex-col items-center justify-center p-8 min-h-[380px]">
//         <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4 hover:bg-blue-50 transition-colors">
//           <Plus size={32} className="text-gray-400 hover:text-blue-500" />
//         </div>
//         <h3 className="text-lg font-semibold text-gray-700 mb-2">New Case Study</h3>
//         <p className="text-sm text-gray-500">Start from a template or blank</p>
//       </div>
//     </div>
//   );

//   const CaseStudyModal = () => {
//     if (!isModalOpen || !selectedCaseStudy) return null;

//     const handleClose = () => {
//       setIsModalOpen(false);
//       setSelectedCaseStudy(null);
//     };

//     const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
//       if (e.target === e.currentTarget) {
//         handleClose();
//       }
//     };

//     return (
//       <div
//         className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-center p-4"
//         onClick={handleBackdropClick}
//       >
//         <div className="w-full max-w-3xl max-h-[80vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
//           {/* Header */}
//           <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-start">
//             <div className="flex-1">
//               <h2 className="text-2xl font-bold text-gray-900 mb-2">
//                 {selectedCaseStudy.data?.blocks?.[0]?.heading ?? "Untitled Case Study"}
//               </h2>
//               <p className="text-sm text-gray-600">
//                 {selectedCaseStudy.serviceDomain?.name ?? "No Domain"}
//                 {selectedCaseStudy.category?.name && ` • ${selectedCaseStudy.category.name}`}
//               </p>
//             </div>
//             <button
//               onClick={handleClose}
//               className="ml-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
//             >
//               <X size={24} className="text-gray-500" />
//             </button>
//           </div>

//           {/* Content */}
//           <div className="px-6 py-6">
//             {/* Status and Meta Info */}
//             <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
//               <div>
//                 <span className="text-sm text-gray-600">Status: </span>
//                 <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                   selectedCaseStudy.status === 'PUBLISHED' 
//                     ? 'bg-green-100 text-green-700' 
//                     : 'bg-orange-100 text-orange-700'
//                 }`}>
//                   {selectedCaseStudy.status}
//                 </span>
//               </div>
//               <div className="text-sm text-gray-600">
//                 <Calendar size={16} className="inline mr-1" />
//                 Created: {new Date(selectedCaseStudy.createdAt).toLocaleDateString('en-US', {
//                   month: 'long',
//                   day: 'numeric',
//                   year: 'numeric'
//                 })}
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="flex gap-3 mb-6">
//               <button
//                 onClick={() => router.push(`/dashboard/user/case-studies/${selectedCaseStudy.id}`)}
//                 className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//               >
//                 <Edit size={18} />
//                 Edit
//               </button>
//               <button
//                 onClick={() => {/* Add view logic */}}
//                 className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
//               >
//                 <Eye size={18} />
//                 View
//               </button>
//               <button
//                 onClick={() => {/* Add delete logic */}}
//                 className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors ml-auto"
//               >
//                 <Trash2 size={18} />
//                 Delete
//               </button>
//             </div>

//             {/* Blocks */}
//             <div>
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Sections ({selectedCaseStudy.data?.blocks?.length || 0})</h3>
//               <div className="space-y-4">
//                 {selectedCaseStudy.data?.blocks?.map((block: any, index: number) => (
//                   <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
//                     <div className="flex items-center gap-3">
//                       <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
//                         {index + 1}
//                       </span>
//                       <h4 className="text-base font-semibold text-gray-800">{block.heading || 'Untitled Section'}</h4>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const Pagination = () => {
//     const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    
//     return (
//       <div className="flex items-center justify-between mt-8">
//         <p className="text-sm text-gray-600">
//           Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStudies.length)} of {filteredStudies.length} case studies
//         </p>
//         <div className="flex items-center gap-2">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Previous
//           </button>
//           {pages.map(page => (
//             <button
//               key={page}
//               onClick={() => setCurrentPage(page)}
//               className={`w-10 h-10 rounded-md font-medium text-sm ${
//                 currentPage === page
//                   ? 'bg-blue-600 text-white'
//                   : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//               }`}
//             >
//               {page}
//             </button>
//           ))}
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Next
//           </button>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">My Case Studies</h1>
//           <p className="text-gray-600">Manage and organize your case study portfolio</p>
//         </div>

//         {/* Search and Filter Bar */}
//         <div className="flex gap-4 mb-8">
//           <div className="flex-1 relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
//             <input
//               type="text"
//               placeholder="Search case studies..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//             />
//           </div>
//           <button className="px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 font-medium text-gray-700">
//             <Filter size={20} />
//             Filters
//           </button>
//         </div>

//         {/* Case Studies Grid */}
//         {isLoading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {[1, 2, 3, 4].map(i => (
//               <div key={i} className="bg-white rounded-lg shadow-sm h-96 animate-pulse">
//                 <div className="h-48 bg-gray-200"></div>
//                 <div className="p-5 space-y-3">
//                   <div className="h-6 bg-gray-200 rounded w-3/4"></div>
//                   <div className="h-4 bg-gray-200 rounded w-1/2"></div>
//                   <div className="h-4 bg-gray-200 rounded w-full"></div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         ) : caseStudies.length === 0 ? (
//           <div className="text-center py-16">
//             <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
//               <FileText size={48} className="text-gray-400" />
//             </div>
//             <h3 className="text-xl font-semibold text-gray-700 mb-2">No case studies yet</h3>
//             <p className="text-gray-500 mb-6">Create your first case study to get started</p>
//             <button
//               onClick={() => router.push('/dashboard/user/case-studies')}
//               className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center gap-2"
//             >
//               <Plus size={20} />
//               Create Case Study
//             </button>
//           </div>
//         ) : (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {paginatedStudies.map(study => (
//                 <CaseStudyCard key={study.id} study={study} />
//               ))}
//               {currentPage === 1 && <NewCaseStudyCard />}
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && <Pagination />}
//           </>
//         )}
//       </div>

//       {/* Modal */}
//       <CaseStudyModal />
//     </div>
//   );
// };

// export default MyCaseStudiesPage;


// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// 'use client';

// import React, { useState, useEffect } from 'react';
// import { Search, Filter, Plus, FileText, Calendar, X, Edit, Trash2, Eye } from 'lucide-react';
// import { useCurrentUser } from '@/hooks/auth/useCurrentUser';
// import { useRouter } from 'next/navigation';

// type CaseStudy = {
//   id: string;
//   status: string;
//   createdAt: string;
//   data: {
//     blocks: {
//       heading: string;
//       content?: string;
//       [key: string]: any;
//     }[];
//   };
//   serviceDomain?: {
//     id: string;
//     name: string;
//   };
//   category?: {
//     id: string;
//     name: string;
//   };
// };

// const MyCaseStudiesPage = () => {
//   const user = useCurrentUser();
//   const router = useRouter();
//   const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [isLoading, setIsLoading] = useState(true);
//   const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   const itemsPerPage = 4;

//   useEffect(() => {
//     if (!user) return;

//     const fetchCaseStudies = async () => {
//       setIsLoading(true);
//       try {
//         const response = await fetch(`/api/case-studies?key=${user.id}`);
//         const result = await response.json();
//         if (result.success) {
//           setCaseStudies(result.data);
//         }
//       } catch (error) {
//         console.error('Failed to fetch case studies:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchCaseStudies();
//   }, [user]);

//   if (!user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">Unauthorized</h2>
//           <p className="text-gray-600">Please log in to view your case studies.</p>
//         </div>
//       </div>
//     );
//   }

//   const filteredStudies = caseStudies.filter(study => {
//     const title = study.data?.blocks?.[0]?.heading?.toLowerCase() || '';
//     const domain = study.serviceDomain?.name?.toLowerCase() || '';
//     const category = study.category?.name?.toLowerCase() || '';
//     const query = searchQuery.toLowerCase();
//     return title.includes(query) || domain.includes(query) || category.includes(query);
//   });

//   const totalPages = Math.ceil(filteredStudies.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedStudies = filteredStudies.slice(startIndex, startIndex + itemsPerPage);

//   const StatusBadge = ({ status }: { status: string }) => {
//     const statusColors: Record<string, string> = {
//       draft: 'bg-yellow-100 text-yellow-800',
//       published: 'bg-green-100 text-green-800',
//       archived: 'bg-gray-100 text-gray-800',
//     };

//     return (
//       <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status.toLowerCase()] || 'bg-blue-100 text-blue-800'}`}>
//         {status}
//       </span>
//     );
//   };

//   const CaseStudyCard = ({ study }: { study: CaseStudy }) => {
//     const title = study.data?.blocks?.[0]?.heading || 'Untitled Case Study';
//     const sections = study.data?.blocks?.length || 0;
//     const createdDate = new Date(study.createdAt).toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     });

//     const tags = [
//       study.serviceDomain?.name,
//       study.category?.name
//     ].filter(Boolean);

//     // Get preview of content from first block
//     const firstBlock = study.data?.blocks?.[0];
//     const preview = firstBlock?.content || 'No content available';
//     const previewText = preview.length > 150 ? preview.substring(0, 150) + '...' : preview;

//     const handleClick = () => {
//       setSelectedCaseStudy(study);
//       setIsModalOpen(true);
//     };

//     return (
//       <div
//         onClick={handleClick}
//         className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 cursor-pointer group"
//       >
//         {/* Header */}
//         <div className="flex items-start justify-between mb-4">
//           <div className="flex items-start gap-3 flex-1">
//             <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
//               <FileText className="w-5 h-5 text-blue-600" />
//             </div>
//             <div className="flex-1">
//               <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
//                 {title}
//               </h3>
//               <p className="text-sm text-gray-600 line-clamp-2">
//                 {previewText}
//               </p>
//             </div>
//           </div>
//           <StatusBadge status={study.status} />
//         </div>

//         {/* Tags */}
//         {/* {tags.length > 0 && (
//           <div className="flex flex-wrap gap-2 mb-4">
//             {tags.map((tag, idx) => (
//               <span
//                 key={idx}
//                 className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
//               >
//                 {tag}
//               </span>
//             ))}
//           </div>
//         )} */}

//         {/* Footer */}
//         <div className="flex items-center justify-between pt-4 border-t border-gray-100">
//           <div className="flex items-center gap-4 text-sm text-gray-500">
//             <div className="flex items-center gap-1">
//               <FileText className="w-4 h-4" />
//               <span>{sections} Section{sections !== 1 ? 's' : ''}</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <Calendar className="w-4 h-4" />
//               <span>{createdDate}</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const NewCaseStudyCard = () => (
//     <div
//       onClick={() => router.push('/dashboard/user/case-studies')}
//       className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-dashed border-blue-300 p-6 hover:border-blue-400 hover:shadow-md transition-all duration-200 cursor-pointer group h-full flex flex-col items-center justify-center min-h-[280px]"
//     >
//       <div className="p-4 bg-white rounded-full mb-4 group-hover:scale-110 transition-transform">
//         <Plus className="w-8 h-8 text-blue-600" />
//       </div>
//       <h3 className="text-lg font-semibold text-gray-900 mb-2">New Case Study</h3>
//       <p className="text-sm text-gray-600 text-center">Start from a template or blank</p>
//     </div>
//   );

//   const CaseStudyModal = () => {
//     if (!isModalOpen || !selectedCaseStudy) return null;

//     const handleClose = () => {
//       setIsModalOpen(false);
//       setSelectedCaseStudy(null);
//     };

//     const handleBackdropClick = (e: React.MouseEvent) => {
//       if (e.target === e.currentTarget) {
//         handleClose();
//       }
//     };

//     const handleDelete = async () => {
//       if (!confirm('Are you sure you want to delete this case study?')) return;
      
//       try {
//         const response = await fetch(`/api/case-studies/${selectedCaseStudy.id}`, {
//           method: 'DELETE',
//         });
        
//         if (response.ok) {
//           setCaseStudies(prev => prev.filter(s => s.id !== selectedCaseStudy.id));
//           handleClose();
//         }
//       } catch (error) {
//         console.error('Failed to delete case study:', error);
//         alert('Failed to delete case study');
//       }
//     };

//     return (
//       <div
//         onClick={handleBackdropClick}
//         className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
//       >
//         <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
//           {/* Header */}
//           <div className="p-6 border-b border-gray-200 flex items-start justify-between">
//             <div className="flex-1">
//               <h2 className="text-2xl font-bold text-gray-900 mb-2">
//                 {selectedCaseStudy.data?.blocks?.[0]?.heading || "Untitled Case Study"}
//               </h2>
//               <div className="flex items-center gap-2 text-sm text-gray-600">
//                 <span className="font-medium">{selectedCaseStudy.serviceDomain?.name || "No Domain"}</span>
//                 {selectedCaseStudy.category?.name && (
//                   <>
//                     <span>•</span>
//                     <span>{selectedCaseStudy.category.name}</span>
//                   </>
//                 )}
//                                     <span>•</span>

//                  <div className="text-sm text-gray-500">
//                 Created: {new Date(selectedCaseStudy.createdAt).toLocaleDateString('en-US', {
//                   month: 'long',
//                   day: 'numeric',
//                   year: 'numeric'
//                 })}
//               </div>
//               </div>
//             </div>
//             <button
//               onClick={handleClose}
//               className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//             >
//               <X className="w-5 h-5 text-gray-500" />
//             </button>
//           </div>

//           {/* Content */}
//           <div className="flex-1 overflow-y-auto p-6">
//             {/* Status and Meta Info */}
        

//             {/* All Sections */}
//             <div>
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">
//                 All Sections ({selectedCaseStudy.data?.blocks?.length || 0})
//               </h3>
//               <div className="space-y-4">
//                 {selectedCaseStudy.data?.blocks?.map((block: any, index: number) => (
//                   <div
//                     key={index}
//                     className="bg-gray-50 rounded-lg p-4 border border-gray-200"
//                   >
//                     <div className="flex items-start gap-3">
//                       <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
//                         {index + 1}
//                       </div>
//                       <div className="flex-1">
//                         <h4 className="font-semibold text-gray-900 mb-2">
//                           {block.heading || 'Untitled Section'}
//                         </h4>
//                         {block.content && (
//                           <p className="text-sm text-gray-600 whitespace-pre-wrap">
//                             {block.content}
//                           </p>
//                         )}
//                         {/* Display all other fields */}
//                       {Object.entries(block).map(([key, value]) => {
//   if (
//     key === 'id' ||
//     key === 'heading' ||
//     key === 'content' ||
//     !value
//   )
//     return null;

//   return (
//     <div key={key} className="mt-2">
//       <span className="text-xs font-medium text-gray-500 uppercase">
//         {key}:{' '}
//       </span>
//       <span className="text-sm text-gray-700">
//         {typeof value === 'object'
//           ? JSON.stringify(value, null, 2)
//           : String(value)}
//       </span>
//     </div>
//   );
// })}

//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const Pagination = () => {
//     const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

//     return (
//       <div className="flex items-center justify-between mt-8">
//         <p className="text-sm text-gray-600">
//           Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStudies.length)} of {filteredStudies.length} case studies
//         </p>
//         <div className="flex items-center gap-2">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Previous
//           </button>
//           {pages.map(page => (
//             <button
//               key={page}
//               onClick={() => setCurrentPage(page)}
//               className={`w-10 h-10 rounded-md font-medium text-sm ${
//                 currentPage === page
//                   ? 'bg-blue-600 text-white'
//                   : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//               }`}
//             >
//               {page}
//             </button>
//           ))}
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Next
//           </button>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">My Case Studies</h1>
//           <p className="text-gray-600">Manage and organize your case study portfolio</p>
//         </div>

//         {/* Search and Filter Bar */}
//         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
//           <div className="flex items-center gap-4">
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search case studies..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//               />
//             </div>
//             <button className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
//               <Filter className="w-5 h-5 text-gray-600" />
//               <span className="font-medium text-gray-700">Filters</span>
//             </button>
//           </div>
//         </div>

//         {/* Case Studies Grid */}
//         {isLoading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {[1, 2, 3, 4].map(i => (
//               <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
//                 <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
//                 <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
//                 <div className="h-4 bg-gray-200 rounded w-2/3"></div>
//               </div>
//             ))}
//           </div>
//         ) : caseStudies.length === 0 ? (
//           <div className="text-center py-12">
//             <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//             <h3 className="text-xl font-semibold text-gray-900 mb-2">No case studies yet</h3>
//             <p className="text-gray-600 mb-6">Create your first case study to get started</p>
//             <button
//               onClick={() => router.push('/dashboard/user/case-studies')}
//               className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center gap-2"
//             >
//               <Plus className="w-5 h-5" />
//               Create Case Study
//             </button>
//           </div>
//         ) : (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {paginatedStudies.map(study => (
//                 <CaseStudyCard key={study.id} study={study} />
//               ))}
//               {currentPage === 1 && <NewCaseStudyCard />}
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && <Pagination />}
//           </>
//         )}
//       </div>

//       {/* Modal */}
//       <CaseStudyModal />
//     </div>
//   );
// };

// export default MyCaseStudiesPage;


/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, FileText, Calendar, X, Edit, Trash2, Eye } from 'lucide-react';
import { useCurrentUser } from '@/hooks/auth/useCurrentUser';
import { useRouter } from 'next/navigation';

type CaseStudy = {
  id: string;
  status: string;
  createdAt: string;
  data: {
    blocks: {
      heading: string;
      content?: string;
      [key: string]: any;
    }[];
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

const MyCaseStudiesPage = () => {
  const user = useCurrentUser();
  const router = useRouter();
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 4;

  useEffect(() => {
    if (!user) return;

    const fetchCaseStudies = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/case-studies?key=${user.id}`);
        const result = await response.json();
        if (result.success) {
          setCaseStudies(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch case studies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCaseStudies();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unauthorized</h2>
          <p className="text-gray-600">Please log in to view your case studies.</p>
        </div>
      </div>
    );
  }

  const filteredStudies = caseStudies.filter(study => {
    const title = study.data?.blocks?.[0]?.heading?.toLowerCase() || '';
    const domain = study.serviceDomain?.name?.toLowerCase() || '';
    const category = study.category?.name?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    return title.includes(query) || domain.includes(query) || category.includes(query);
  });

  const totalPages = Math.ceil(filteredStudies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudies = filteredStudies.slice(startIndex, startIndex + itemsPerPage);

  const StatusBadge = ({ status }: { status: string }) => {
    const statusColors: Record<string, string> = {
      draft: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
      archived: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status.toLowerCase()] || 'bg-blue-100 text-blue-800'}`}>
        {status}
      </span>
    );
  };

  const CaseStudyCard = ({ study }: { study: CaseStudy }) => {
    const title = study.data?.blocks?.[0]?.heading || 'Untitled Case Study';
    const sections = study.data?.blocks?.length || 0;
    const createdDate = new Date(study.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const tags = [
      study.serviceDomain?.name,
      study.category?.name
    ].filter(Boolean);

    // Get preview of content from first block
    const firstBlock = study.data?.blocks?.[0];
    const preview = firstBlock?.content || 'No content available';
    const previewText = preview.length > 150 ? preview.substring(0, 150) + '...' : preview;

    const handleClick = () => {
      setSelectedCaseStudy(study);
      setIsModalOpen(true);
    };

    return (
      <div
        onClick={handleClick}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 cursor-pointer group"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                {title}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-2">
                {previewText}
              </p>
            </div>
          </div>
          <StatusBadge status={study.status} />
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              <span>{sections} Section{sections !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{createdDate}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const NewCaseStudyCard = () => (
    <div
      onClick={() => router.push('/dashboard/user/case-studies')}
      className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-dashed border-blue-300 p-6 hover:border-blue-400 hover:shadow-md transition-all duration-200 cursor-pointer group h-full flex flex-col items-center justify-center min-h-[280px]"
    >
      <div className="p-4 bg-white rounded-full mb-4 group-hover:scale-110 transition-transform">
        <Plus className="w-8 h-8 text-blue-600" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">New Case Study</h3>
      <p className="text-sm text-gray-600 text-center">Start from a template or blank</p>
    </div>
  );

  const CaseStudyModal = () => {
    if (!isModalOpen || !selectedCaseStudy) return null;

    const handleClose = () => {
      setIsModalOpen(false);
      setSelectedCaseStudy(null);
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        handleClose();
      }
    };

    const handleDelete = async () => {
      if (!confirm('Are you sure you want to delete this case study?')) return;
      
      try {
        const response = await fetch(`/api/case-studies/${selectedCaseStudy.id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          setCaseStudies(prev => prev.filter(s => s.id !== selectedCaseStudy.id));
          handleClose();
        }
      } catch (error) {
        console.error('Failed to delete case study:', error);
        alert('Failed to delete case study');
      }
    };

    return (
      <div
        onClick={handleBackdropClick}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedCaseStudy.data?.blocks?.[0]?.heading || "Untitled Case Study"}
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-medium">{selectedCaseStudy.serviceDomain?.name || "No Domain"}</span>
                {selectedCaseStudy.category?.name && (
                  <>
                    <span>•</span>
                    <span>{selectedCaseStudy.category.name}</span>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Status and Meta Info */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <div>
                <span className="text-sm text-gray-500">Status: </span>
                <StatusBadge status={selectedCaseStudy.status} />
              </div>
              <div className="text-sm text-gray-500">
                Created: {new Date(selectedCaseStudy.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => router.push(`/dashboard/user/case-studies/${selectedCaseStudy.id}`)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              {/* <button
                onClick={() => {
                  // Add view logic here
                  console.log('View case study');
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Eye className="w-4 h-4" />
                View
              </button> */}
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors ml-auto"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>

            {/* All Sections */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                All Sections ({selectedCaseStudy.data?.blocks?.length || 0})
              </h3>
              <div className="space-y-4">
                {selectedCaseStudy.data?.blocks?.map((block: any, index: number) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-2">
                          {block.heading || 'Untitled Section'}
                        </h4>
                        {block.content && (
                          <p className="text-sm text-gray-600 whitespace-pre-wrap">
                            {block.content}
                          </p>
                        )}
                        {/* Display all other fields */}
                        {Object.entries(block).map(([key, value]) => {
                          if (key === 'heading' || key === 'content' || !value) return null;
                          return (
                            <div key={key} className="mt-2">
                              <span className="text-xs font-medium text-gray-500 uppercase">{key}: </span>
                              <span className="text-sm text-gray-700">
                                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Pagination = () => {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
      <div className="flex items-center justify-between mt-8">
        <p className="text-sm text-gray-600">
          Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStudies.length)} of {filteredStudies.length} case studies
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          {pages.map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-10 h-10 rounded-md font-medium text-sm ${
                currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Case Studies</h1>
          <p className="text-gray-600">Manage and organize your case study portfolio</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search case studies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-700">Filters</span>
            </button>
          </div>
        </div>

        {/* Case Studies Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : caseStudies.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No case studies yet</h3>
            <p className="text-gray-600 mb-6">Create your first case study to get started</p>
            <button
              onClick={() => router.push('/dashboard/user/case-studies')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Case Study
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {paginatedStudies.map(study => (
                <CaseStudyCard key={study.id} study={study} />
              ))}
              {currentPage === 1 && <NewCaseStudyCard />}
            </div>

            {/* Pagination */}
            {totalPages > 1 && <Pagination />}
          </>
        )}
      </div>

      {/* Modal */}
      <CaseStudyModal />
    </div>
  );
};

export default MyCaseStudiesPage;