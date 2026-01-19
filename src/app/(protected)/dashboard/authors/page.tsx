/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import AdminArticlesCards from '@/components/authordashboard';
import AdminArticlesTable from '@/components/authordashboard';
import NewsForm from '@/components/newsform'
import { useCurrentUser } from '@/hooks/auth';
import React, { useEffect, useState } from 'react'

function Page() {
  const user = useCurrentUser(); // Moved inside the component
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Define categories inside the component
  const categories = [
    { id: '1', name: 'Technology' },
    { id: '2', name: 'Politics' },
    { id: '3', name: 'Sports' },
  ];

  useEffect(() => {
    fetch("/api/articles")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setArticles(res.data);
          setError('');
        } else {
          setError('Failed to load articles');
          console.error("Failed to load articles");
        }
      })
      .catch(error => {
        setError('Error fetching articles');
        console.error("Error fetching articles:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading articles...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Article Management</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="mb-8">
     
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-4">Existing Articles</h2>
        {user && user.id ? (
          <AdminArticlesCards currentUserId={user.id} />
        ) : (
          <div className="text-red-500">User not found.</div>
        )}
      </div>
    </div>
  );
}

export default Page;