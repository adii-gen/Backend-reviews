// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// 'use client'

// import AdminArticlesTable from '@/components/authordashboard';
// import { useCurrentUser } from '@/hooks/auth';
// import React, { useEffect, useState } from 'react'

// function Page() {
//   const [articles, setArticles] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   // Get the current user from your auth hook
//   const currentUser = useCurrentUser();
//   const userId = currentUser?.id; // Use the actual user ID from auth

//   // Define categories inside the component
//   const categories = [
//     { id: '1', name: 'Technology' },
//     { id: '2', name: 'Politics' },
//     { id: '3', name: 'Sports' },
//   ];

//   useEffect(() => {
//     if (!userId) {
//       setLoading(false);
//       return;
//     }
//     console.log('Fetching articles for user:', userId);
//     // console.log('API URL:', `/api/articles?status=Draft&userId=${userId}`);
//     // Fetch articles for the specific user
//     fetch(`/api/articles?status=true&userId=${userId}`)
//       .then((res) => res.json())
//       .then((res) => {
//         if (res.success) {
//           setArticles(res.data);
//           setError('');
//         } else {
//           setError('Failed to load articles');
//           console.error("Failed to load articles");
//         }
//       })
//       .catch(error => {
//         setError('Error fetching articles');
//         console.error("Error fetching articles:", error);
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   }, [userId]); // Add userId to dependency array

//   if (loading) {
//     return <div className="flex justify-center items-center h-64">Loading articles...</div>;
//   }

//   if (!userId) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
//           Please log in to view your articles
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container bg-gray-50 mx-auto p-4">
//       {error && (
//         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
//           {error}
//         </div>
//       )}
     

//       {/* <div className="mb-8">
//         <NewsForm />
//       </div> */}

//       <div>
//         <AdminArticlesTable currentUserId={userId} />
//       </div>
//     </div>
//   );
// }

// export default Page;


// 'use client';

// import React, { useEffect, useState } from 'react';
// import { Copy, Check } from 'lucide-react';

// interface User {
//   id: string;
//   apiKey: string;
// }

// export default function AdminUsersPage() {
//   const [users, setUsers] = useState<User[]>([]);
//   const [copiedId, setCopiedId] = useState<string | null>(null);

//   // 🔹 Mock API call (replace with real API)
//   useEffect(() => {
//     const fetchUsers = async () => {
//       // Example response
//       const data: User[] = [
//         { id: 'USR_1001', apiKey: 'sk_live_ajsd9823ksd' },
//         { id: 'USR_1002', apiKey: 'sk_live_kasd9823aaa' },
//         { id: 'USR_1003', apiKey: 'sk_live_2398asdjhs' },
//       ];
//       setUsers(data);
//     };

//     fetchUsers();
//   }, []);

//   const copyKey = async (key: string, userId: string) => {
//     await navigator.clipboard.writeText(key);
//     setCopiedId(userId);
//     setTimeout(() => setCopiedId(null), 1500);
//   };

//   return (
//     <div className="p-8 max-w-6xl mx-auto">
//       <h1 className="text-2xl font-bold mb-6"> Admin – Users & Keys</h1>

//       <div className="bg-white rounded-xl shadow border">
//         <div className="grid grid-cols-3 font-semibold text-sm text-gray-600 px-6 py-4 border-b">
//           <span>User ID</span>
//           <span>API Key</span>
//           <span className="text-right">Action</span>
//         </div>

//         {users.map((user) => (
//           <div
//             key={user.id}
//             className="grid grid-cols-3 items-center px-6 py-4 border-b last:border-b-0 hover:bg-gray-50"
//           >
//             {/* User ID */}
//             <span className="font-medium">{user.id}</span>

//             {/* API Key */}
//             <span className="font-mono text-sm text-gray-700 truncate max-w-[280px]">
//               {user.apiKey}
//             </span>

//             {/* Copy Button */}
//             <div className="flex justify-end">
//               <button
//                 onClick={() => copyKey(user.apiKey, user.id)}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-100 transition"
//               >
//                 {copiedId === user.id ? (
//                   <>
//                     <Check size={16} className="text-green-600" />
//                     Copied
//                   </>
//                 ) : (
//                   <>
//                     <Copy size={16} />
//                     Copy Key
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>
//         ))}

//         {users.length === 0 && (
//           <div className="p-6 text-center text-gray-500">
//             No users found
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface User {
  id: string;
  name: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

 useEffect(() => {
  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const json = await res.json();

      if (json.success) {
        setUsers(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch users', error);
    }
  };

  fetchUsers();
}, []);


  const copyId = async (id: string) => {
    await navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Admin – Users</h1>

      <div className="bg-white rounded-xl shadow border">
        <div className="grid grid-cols-3 font-semibold text-sm text-gray-600 px-6 py-4 border-b">
          <span>User Name</span>
                    <span>Key</span>

          <span className="text-right">Action</span>
        </div>

        {users.map((user) => (
          <div
            key={user.id}
            className="grid grid-cols-3 items-center px-6 py-4 border-b last:border-b-0 hover:bg-gray-50"
          >

            {/* User ID */}
            <span className="font-mono text-sm truncate">
                    {user.name}
            </span>

            {/* User Name */}
            <span className="font-medium">
              {user.id}
            </span>

            {/* Copy Button */}
            <div className="flex justify-end">
              <button
                onClick={() => copyId(user.id)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-100 transition"
              >
                {copiedId === user.id ? (
                  <>
                    <Check size={16} className="text-green-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy ID
                  </>
                )}
              </button>
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No users found
          </div>
        )}
      </div>
    </div>
  );
}
