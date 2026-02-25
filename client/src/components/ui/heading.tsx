interface HeadingProps {
  title: string;
  description: string;
}

export const Heading: React.FC<HeadingProps> = ({ title, description }) => {
  return (
    <div>
      <h2 className="text-2xl font-medium mb-2 text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>
      <p className="text-sm text-zinc-600 mb-2 dark:text-zinc-400">
        {description}
      </p>
    </div>
  );
};
