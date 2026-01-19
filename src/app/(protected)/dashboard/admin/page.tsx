/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import AdminArticlesTable from '@/components/authordashboard';
import { useCurrentUser } from '@/hooks/auth';
import React, { useEffect, useState } from 'react'

function Page() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get the current user from your auth hook
  const currentUser = useCurrentUser();
  const userId = currentUser?.id; // Use the actual user ID from auth

  // Define categories inside the component
  const categories = [
    { id: '1', name: 'Technology' },
    { id: '2', name: 'Politics' },
    { id: '3', name: 'Sports' },
  ];

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    console.log('Fetching articles for user:', userId);
    // console.log('API URL:', `/api/articles?status=Draft&userId=${userId}`);
    // Fetch articles for the specific user
    fetch(`/api/articles?status=true&userId=${userId}`)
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
  }, [userId]); // Add userId to dependency array

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading articles...</div>;
  }

  if (!userId) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          Please log in to view your articles
        </div>
      </div>
    );
  }

  return (
    <div className="container bg-gray-50 mx-auto p-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
     

      {/* <div className="mb-8">
        <NewsForm />
      </div> */}

      <div>
        <AdminArticlesTable currentUserId={userId} />
      </div>
    </div>
  );
}

export default Page;