import { Skeleton } from "./ui/skeleton";

export const CategoryCardSkeleton = () => {
  return (
    <div className="flex-shrink-0 flex flex-col items-center gap-2 px-2">
      <Skeleton className="w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] rounded-lg" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
};
