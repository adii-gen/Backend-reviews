
interface UploadResponse {
  message: string;
  url: string;
  key: string;
  fileName: string;
  size: number; // File size in bytes
}

  const uploadFile = async (fileToUpload: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', fileToUpload);

    const response = await fetch('/api/aws-upload', {
      method: 'POST',
      body: formData,
    });

    const result: UploadResponse | { error: string } = await response.json();
    
    if (response.ok && 'url' in result) {
      // Add file size to the result
      return {
        ...result,
        size: fileToUpload.size // File size in bytes
      };
    } else {
      throw new Error('error' in result ? result.error : 'Upload failed');
    }
};

export default uploadFile;
