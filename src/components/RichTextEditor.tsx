// "use client";

// import React from "react";
// import dynamic from "next/dynamic";
// import "react-quill/dist/quill.snow.css";

// const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

// interface Pros{
//     value : string;
//     onChange : (pfd:string) => void;
// }
// const RichTextEditor: React.FC<Pros> = ({value , onChange}) => {
//   const [internalValue, setInternalValue] = React.useState(value || "");
  
//   // Sync with external value changes
//   React.useEffect(() => {
//     if (value !== undefined) {
//       setInternalValue(value);
//     }
//   }, [value]);

//   const handleChange = (content: string) => {
//     setInternalValue(content);
//     if (onChange) {
//       onChange(content);
//     }
//   };

//   useImperativeHandle(ref, () => ({
//     getContent: () => internalValue,
//     setContent: (content: string) => {
//       setInternalValue(content);
//       if (onChange) {
//         onChange(content);
//       }
//     },
//     reset: () => {
//       setInternalValue("");
//       if (onChange) {
//         onChange("");
//       }
//     }
//   }));

// return (
// <div className="p-4 space-y-4">
// <ReactQuill theme="snow" value={value} onChange={onChange} />
// {/* <div className="border p-4 rounded bg-white" dangerouslySetInnerHTML={{ __html: value }} /> */}
// </div>
// );
// };

// export default RichTextEditor;

// richtexteditor.tsx
"use client";

import React, { forwardRef, useImperativeHandle } from "react";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

export type RichTextEditorHandle = {
  getContent: () => string;
  setContent: (content: string) => void;
  reset: () => void;
};

interface Props {
  value?: string;
  onChange?: (content: string) => void;
}

const RichTextEditor = forwardRef<RichTextEditorHandle, Props>(({ value, onChange }, ref) => {
  const [internalValue, setInternalValue] = React.useState(value || "");
    
  // Sync with external value changes
  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const handleChange = (content: string) => {
    setInternalValue(content);
    if (onChange) {
      onChange(content);
    }
  };

  useImperativeHandle(ref, () => ({
    getContent: () => internalValue,
    setContent: (content: string) => {
      setInternalValue(content);
      if (onChange) {
        onChange(content);
      }
    },
    reset: () => {
      setInternalValue("");
      if (onChange) {
        onChange("");
      }
    }
  }));

  return (
    <ReactQuill 
      theme="snow" 
      value={internalValue} 
      onChange={handleChange}
    />
  );
});

RichTextEditor.displayName = "RichTextEditor";

export default RichTextEditor;