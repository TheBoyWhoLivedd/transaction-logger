import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMedia } from "react-use";
import { Drawer } from "vaul";
import * as React from "react";
import { AudioUploadComponent } from "./upload-audio";
import { ReloadIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import { useUploadFilesMutation } from "../transactionsApiSlice";
import { useAuth } from "@clerk/clerk-react";
import { cn, formatFileSize } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { UploadCloud, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

// Deduplicate files by name + size + lastModified
function deduplicateFiles(existing: File[], incoming: File[]): File[] {
  const key = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;
  const seen = new Set(existing.map(key));
  const merged = [...existing];
  for (const f of incoming) {
    if (!seen.has(key(f))) {
      seen.add(key(f));
      merged.push(f);
    }
  }
  return merged;
}

// Image upload dropzone component
const ImageDropzone: React.FC<{ onUploadSuccess: () => void }> = ({
  onUploadSuccess,
}) => {
  const [files, setFiles] = React.useState<File[]>([]);
  const [dragActive, setDragActive] = React.useState(false);
  const { userId } = useAuth();
  const [uploadFiles, { isLoading }] = useUploadFilesMutation();

  const thumbUrls = React.useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files]
  );

  // Revoke old object URLs on change
  React.useEffect(() => {
    return () => thumbUrls.forEach((u) => URL.revokeObjectURL(u));
  }, [thumbUrls]);

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  const handleFiles = (selected: FileList | File[]) => {
    const arr = Array.from(selected);
    setFiles((prev) => deduplicateFiles(prev, arr));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleUploadClick = async () => {
    if (!files.length) return;

    const toastId = toast.loading("Uploading files...");
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("file", file));
      formData.append("clerkId", userId || "");

      await uploadFiles(formData).unwrap();
      toast.success("Files uploaded successfully", { id: toastId });
      setFiles([]);
      onUploadSuccess();
    } catch {
      toast.dismiss(toastId);
    }
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor="image-input"
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center w-full border-2 border-dashed rounded-md cursor-pointer p-8 text-muted-foreground transition",
          dragActive
            ? "border-primary bg-primary/5"
            : "hover:bg-accent/20",
          files.length && !dragActive && "border-solid border-ring"
        )}
      >
        <UploadCloud className="h-8 w-8 mb-3" />
        <span className="text-sm font-medium">
          Drag & drop images here, or click to browse
        </span>
        <span className="text-xs text-muted-foreground mt-1">
          JPEG, PNG, or GIF
        </span>
        <Input
          id="image-input"
          type="file"
          accept="image/jpeg,image/png,image/gif"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) {
              handleFiles(e.target.files);
              // Reset so re-selecting same files works
              e.target.value = "";
            }
          }}
        />
      </label>

      {/* Thumbnail grid */}
      <AnimatePresence mode="popLayout">
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto">
              {files.map((f, i) => (
                <motion.div
                  key={`${f.name}-${f.size}-${f.lastModified}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="group relative aspect-square rounded-md overflow-hidden bg-muted"
                >
                  <img
                    src={thumbUrls[i]}
                    alt={f.name}
                    className="h-full w-full object-cover"
                  />
                  {/* Hover overlay with remove button */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        removeFile(i);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {/* File size badge */}
                  <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-0.5 leading-tight">
                    {formatFileSize(f.size)}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Summary line */}
            <p className="text-xs text-muted-foreground mt-2">
              {files.length} {files.length === 1 ? "file" : "files"} selected
              {" \u2014 "}
              {formatFileSize(totalSize)} total
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={handleUploadClick}
        disabled={isLoading || !files.length}
        className="w-full"
      >
        {isLoading ? (
          <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
        ) : null}
        {isLoading ? "Uploading..." : "Upload Images"}
      </Button>
    </div>
  );
};

// Main dialog component
export const AiUploadDialog: React.FC = () => {
  const [open, setOpen] = React.useState(false);
  const isMobile = useMedia("(max-width: 1024px)", false);

  const handleUploadSuccess = () => {
    setOpen(false);
  };

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Trigger asChild>
          <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-500 hover:to-teal-500">
            <Sparkles className="h-4 w-4" /> Upload with AI
          </Button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay>
            <div className="fixed inset-0 z-50 bg-gray-900/40 dark:bg-black/40" />
          </Drawer.Overlay>
          <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] mt-24 h-[85vh] fixed bottom-0 left-0 right-0 outline-none z-50">
            <div className="pt-0 bg-background rounded-t-[10px] flex-1 overflow-y-auto">
              <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 dark:bg-neutral-700 mb-8" />
              <div className="px-6 pb-6">
                <UploadTabs onUploadSuccess={handleUploadSuccess} />
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-500 hover:to-teal-500">
          <Sparkles className="h-4 w-4" /> Upload with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg z-50">
        <DialogHeader>
          <DialogTitle>AI-Powered Upload</DialogTitle>
          <DialogDescription>
            Add transactions by uploading receipt images or voice notes. Our AI
            will extract details automatically.
          </DialogDescription>
        </DialogHeader>
        <UploadTabs onUploadSuccess={handleUploadSuccess} />
      </DialogContent>
    </Dialog>
  );
};

// Separated to avoid duplication above
const UploadTabs: React.FC<{ onUploadSuccess: () => void }> = ({
  onUploadSuccess,
}) => {
  return (
    <Tabs defaultValue="images" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="images" className="flex-1">
          Images
        </TabsTrigger>
        <TabsTrigger value="audio" className="flex-1">
          Audio
        </TabsTrigger>
      </TabsList>
      <TabsContent value="images">
        <ImageDropzone onUploadSuccess={onUploadSuccess} />
      </TabsContent>
      <TabsContent value="audio">
        <AudioUploadComponent onUploadSuccess={onUploadSuccess} />
      </TabsContent>
    </Tabs>
  );
};
