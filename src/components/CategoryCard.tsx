interface CategoryCardProps {
  id: string;
  name: string;
  image?: string;
  onClick: () => void;
}

export const CategoryCard = ({ name, image, onClick }: CategoryCardProps) => {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer transition-all hover:opacity-80 px-2"
    >
      <div className="w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] rounded-[35%] bg-muted overflow-hidden flex items-center justify-center p-3">
        {image ? (
          <img 
            src={image} 
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16" className="text-muted-foreground sm:w-10 sm:h-10">
            <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3z"/>
          </svg>
        )}
      </div>
      <div className="text-xs sm:text-sm font-medium text-center max-w-[90px] line-clamp-2">{name}</div>
    </button>
  );
};
