/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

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
function ImageUploader({
  onUploaded,
}: {
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/aws-upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onUploaded(data.url); // 🔥 FINAL URL
    } catch (err) {
      console.error(err);
      alert("Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={uploadImage}
      />
      {uploading && (
        <p style={{ fontSize: 12, color: "#6b7280" }}>
          Uploading image…
        </p>
      )}
    </div>
  );
}

export default function CreateCaseStudyPage() {
  const user = useCurrentUser();
  const [caseStudyName, setCaseStudyName] = useState("");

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
          caseStudyName,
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
<input
  placeholder="Case Study Name"
  value={caseStudyName}
  onChange={(e) => setCaseStudyName(e.target.value)}
  style={{
    width: "100%",
    padding: "12px 14px",
    marginTop: 16,
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 16,
  }}
/>
    <input type="text" />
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
  <div>
    <ImageUploader
      onUploaded={(url) => {
        const existing = Array.isArray(block.value)
          ? block.value
          : [];

        updateBlock(block.id, "value", [...existing, url]);
      }}
    />

    {/* Preview uploaded images */}
    <div
      style={{
        display: "flex",
        gap: 10,
        marginTop: 12,
        flexWrap: "wrap",
      }}
    >
      {Array.isArray(block.value) &&
        block.value.map((img: string, i: number) => (
          <div key={i} style={{ position: "relative" }}>
            <img
              src={img}
              alt=""
              style={{
                width: 120,
                height: 80,
                objectFit: "cover",
                borderRadius: 6,
                border: "1px solid #e5e7eb",
              }}
            />

            {/* remove image */}
            <button
              onClick={() =>
                updateBlock(
                  block.id,
                  "value",
                  block.value.filter((_: any, idx: number) => idx !== i)
                )
              }
              style={{
                position: "absolute",
                top: -6,
                right: -6,
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: 20,
                height: 20,
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              ✕
            </button>
          </div>
        ))}
    </div>
  </div>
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
