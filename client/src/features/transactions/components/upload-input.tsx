import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUploadFilesMutation } from "../transactionsApiSlice";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useAuth } from "@clerk/clerk-react";

export const UploadInput = () => {
  let toastId: string | number;
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadFiles, { isLoading }] = useUploadFilesMutation();
  const { userId } = useAuth();

  const handleUploadClick = async () => {
    toastId = toast.loading("Adding Transaction");
    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("file", file));
      formData.append("clerkId", userId || "");
      const response = await uploadFiles(formData).unwrap();
      toast.success(`Files uploaded successfully`, {
        id: toastId,
      });
      console.log("Uploaded Files", response);
    } catch (error) {
      toast.dismiss(toastId);
      console.error("Upload failed", error);
    }
  };

  return (
    <div className="flex gap-2 mt-2 sm:flex-row flex-col">
      <Input
        className="w-auto"
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files) {
            setSelectedFiles(Array.from(e.target.files));
          }
        }}
      />
      <Button
        onClick={handleUploadClick}
        disabled={isLoading || !selectedFiles.length}
      >
        {isLoading ? (
          <ReloadIcon className="mr-2 w-4 h-4 animate-spin" />
        ) : null}
        {isLoading ? "Uploading Files..." : "Upload Files"}
      </Button>
    </div>
  );
};
