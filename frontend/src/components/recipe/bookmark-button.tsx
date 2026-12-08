
"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSetBookmark } from "@/hooks/queries/use-recipe-queries";

interface BookmarkButtonProps {
    id: string;
    bookmarked: boolean;
    size?: "sm" | "icon";
}

const BookmarkButton = ({
    id,
    bookmarked,
    size = "icon"
}: BookmarkButtonProps) => {
    const [isBookmarked, setIsBookmarked] = useState(bookmarked);
    const setBookmark = useSetBookmark();
    const isLoading = setBookmark.isPending;

    useEffect(() => {
        setIsBookmarked(bookmarked);
    }, [bookmarked]);

    const handleBookmarkToggle = async (
        e: React.MouseEvent<HTMLButtonElement>
    ) => {
        e.stopPropagation();

        if (isLoading) return;

        const previousState = isBookmarked;
        const nextState = !previousState;

        setIsBookmarked(nextState);

        try {
            await setBookmark.mutateAsync({ id, bookmarked: nextState });
        } catch (error) {
            setIsBookmarked(previousState);
            console.error("Failed to toggle bookmark:", error);
        }
    };

    return (
        <Button
            type="button"
            variant={isBookmarked ? "default" : "outline" }
            size={size}
            onClick={handleBookmarkToggle}
            disabled={isLoading}
            aria-label={
                isBookmarked
                    ? "Remove from favourites"
                    : "Add to favourites"
            }
            aria-pressed={isBookmarked}
            className="cursor-pointer"
        >
            <Bookmark
                className={`size-4 transition-colors ${isBookmarked
                    ? "fill-secondary text-secondary"
                    : "text-muted-foreground"
                    }`}
            />

            <span className="sr-only">
                {isBookmarked
                    ? "Remove from favourites"
                    : "Add to favourites"}
            </span>
        </Button>
    );
};

export default BookmarkButton;
