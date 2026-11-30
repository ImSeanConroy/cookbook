
"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

import { Button } from "@/components/ui/button";
import { config } from "@/config";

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
    const [isLoading, setIsLoading] = useState(false);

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

        setIsLoading(true);
        setIsBookmarked(nextState);

        try {
            const res = await fetch(
                `${config.BASE_URL}/api/bookmark/${id}`,
                {
                    method: nextState ? "POST" : "DELETE",
                    credentials: "include",
                }
            );

            if (!res.ok) {
                throw new Error("Failed to update bookmark");
            }
        } catch (error) {
            setIsBookmarked(previousState);
            console.error("Failed to toggle bookmark:", error);
        } finally {
            setIsLoading(false);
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
