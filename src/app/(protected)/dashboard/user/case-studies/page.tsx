// "use client";

// import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
// import { useState } from "react";

// type BlockType = "text" | "keywords" | "images";

// type Block = {
//   id: string;
//   heading: string;
//   type: BlockType;
//   value: any;
// };

// export default function CreateCaseStudyPage() {
//   const user = useCurrentUser();
//   const [blocks, setBlocks] = useState<Block[]>([]);
//   const [loading, setLoading] = useState(false);

//   if (!user) {
//     return <p>Unauthorized</p>;
//   }

//   const addBlock = () => {
//     setBlocks((prev) => [
//       ...prev,
//       {
//         id: crypto.randomUUID(),
//         heading: "",
//         type: "text",
//         value: "",
//       },
//     ]);
//   };

//   const updateBlock = (id: string, field: string, value: any) => {
//     setBlocks((prev) =>
//       prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
//     );
//   };

//   const submitCaseStudy = async () => {
//     try {
//       setLoading(true);

//       if (blocks.length === 0) {
//         alert("Add at least one section");
//         return;
//       }

//       const res = await fetch("/api/case-studies", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//             userId: user.id,
//           serviceDomainId: "f4d36e16-5c3e-4129-a79b-44de5f672671",
//           categoryId:"8ad9fcf3-ec34-4040-95ff-26f558c931a3",
//           data: { blocks },
//         }),
//       });
//       console.log("bodu", await res.json());

//       const result = await res.json();

//       if (!res.ok) {
//         alert(result.message || "Failed");
//         return;
//       }

//       alert("Case study created 🔥");
//       setBlocks([]);
//     } catch (err) {
//       console.error(err);
//       alert("Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{ padding: 24, maxWidth: 800 }}>
//       <h1>Create Case Study</h1>

//       {blocks.map((block) => (
//         <div
//           key={block.id}
//           style={{
//             border: "1px solid #ddd",
//             padding: 16,
//             marginBottom: 16,
//             borderRadius: 8,
//           }}
//         >
//           <input
//             placeholder="Heading"
//             value={block.heading}
//             onChange={(e) =>
//               updateBlock(block.id, "heading", e.target.value)
//             }
//             style={{ width: "100%", marginBottom: 8 }}
//           />

//           <select
//             value={block.type}
//             onChange={(e) =>
//               updateBlock(block.id, "type", e.target.value)
//             }
//           >
//             <option value="text">Text</option>
//             <option value="keywords">Keywords</option>
//             <option value="images">Images</option>
//           </select>

//           {block.type === "text" && (
//             <textarea
//               value={block.value}
//               onChange={(e) =>
//                 updateBlock(block.id, "value", e.target.value)
//               }
//               style={{ width: "100%" }}
//             />
//           )}

//           {block.type === "keywords" && (
//             <input
//               placeholder="comma separated"
//               onChange={(e) =>
//                 updateBlock(block.id, "value", e.target.value.split(","))
//               }
//             />
//           )}

//           {block.type === "images" && (
//             <input
//               placeholder="image URLs"
//               onChange={(e) =>
//                 updateBlock(block.id, "value", e.target.value.split(","))
//               }
//             />
//           )}
//         </div>
//       ))}

//       <button onClick={addBlock}>➕ Add Section</button>
//       <br /><br />
//       <button onClick={submitCaseStudy} disabled={loading}>
//         {loading ? "Saving..." : "Create Case Study"}
//       </button>
//     </div>
//   );
// }




"use client";

import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { useState } from "react";

type BlockType = "text" | "keywords" | "images";

type Block = {
  id: string;
  heading: string;
  type: BlockType;
  value: any;
};

export default function CreateCaseStudyPage() {
  const user = useCurrentUser();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(false);

  if (!user) return <p>Unauthorized</p>;

  const addBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        heading: "",
        type: "text",
        value: "",
      },
    ]);
  };

  const updateBlock = (id: string, field: keyof Block, value: any) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const submitCaseStudy = async () => {
    if (blocks.length === 0) {
      alert("Add at least one section");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`/api/case-studies?key=${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          serviceDomainId: "f4d36e16-5c3e-4129-a79b-44de5f672671",
          categoryId: "8ad9fcf3-ec34-4040-95ff-26f558c931a3",
          data: { blocks },
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result.message || "Failed");
        return;
      }

      alert("Case study created 🚀");
      setBlocks([]);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 28, fontWeight: 600 }}>
        Create Case Study
      </h1>
      <p style={{ color: "#6b7280", marginTop: 4 }}>
        Build your case study section by section
      </p>

      {/* Sections */}
      <div style={{ marginTop: 32 }}>
        {blocks.map((block, index) => (
          <div
            key={block.id}
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              padding: 20,
              marginBottom: 20,
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: 16 }}>
                Section {index + 1}
              </h3>

              <button
                onClick={() => removeBlock(block.id)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ef4444",
                  cursor: "pointer",
                }}
              >
                ✕ Remove
              </button>
            </div>

            {/* Heading */}
            <input
              placeholder="Section heading"
              value={block.heading}
              onChange={(e) =>
                updateBlock(block.id, "heading", e.target.value)
              }
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                marginBottom: 12,
              }}
            />

            {/* Type */}
            <select
              value={block.type}
              onChange={(e) =>
                updateBlock(block.id, "type", e.target.value as BlockType)
              }
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                marginBottom: 12,
              }}
            >
              <option value="text">Text</option>
              <option value="keywords">Keywords</option>
              <option value="images">Images</option>
            </select>

            {/* Value */}
            {block.type === "text" && (
              <textarea
                placeholder="Write content here..."
                value={block.value}
                onChange={(e) =>
                  updateBlock(block.id, "value", e.target.value)
                }
                rows={4}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                }}
              />
            )}

            {block.type === "keywords" && (
              <input
                placeholder="Comma separated keywords"
                onChange={(e) =>
                  updateBlock(
                    block.id,
                    "value",
                    e.target.value.split(",")
                  )
                }
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                }}
              />
            )}

            {block.type === "images" && (
              <input
                placeholder="Image URLs (comma separated)"
                onChange={(e) =>
                  updateBlock(
                    block.id,
                    "value",
                    e.target.value.split(",")
                  )
                }
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div
        style={{
          display: "flex",
          gap: 12,
          marginTop: 24,
        }}
      >
        <button
          onClick={addBlock}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px dashed #6b7280",
            background: "#f9fafb",
            cursor: "pointer",
          }}
        >
          ➕ Add Section
        </button>

        <button
          onClick={submitCaseStudy}
          disabled={loading}
          style={{
            padding: "10px 16px",
            borderRadius: 8,
            border: "none",
            background: loading ? "#9ca3af" : "#111827",
            color: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Saving..." : "Create Case Study"}
        </button>
      </div>
    </div>
  );
}
