
import {
  LucideActivity,
  LucideClock,
  Gauge,
  MoreHorizontal,
} from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import BookmarkButton from "@/components/recipe/bookmark-button";
import RecipeOptions from "./recipe-options";
import { Button } from "../ui/button";

interface RecipeCardProps {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  difficulty: string;
  cuisine: string;
  cookTime: number;
  selected?: boolean;
  calories: number;
  bookmarked: boolean;
}

const RecipeCardTemplate = ({
  id,
  title,
  subtitle,
  imageUrl,
  difficulty,
  cuisine,
  cookTime,
  calories,
  bookmarked,
}: RecipeCardProps) => {
  return (
    <Card
      className="rounded-lg relative mx-auto w-full max-w-sm pt-0 shadow-xs pb-5 gap-5 cursor-pointer group w-[380px]"
    >
      <div className="relative">

        {/* Cuisine badge */}
        <div className="absolute top-0 left-0 z-50 p-3">
          <Badge variant="secondary" className="rounded-sm">
            {cuisine}
          </Badge>
        </div>

        <div
          className={`absolute top-0 right-0 z-50 p-3 transition-all duration-200 ${bookmarked
              ? "opacity-100 visible"
              : "opacity-0 invisible group-hover:opacity-100 group-hover:visible"
            }`}
        >
          <BookmarkButton
            id={id}
            bookmarked={bookmarked}
          />
        </div>

        {/* Recipe image */}
        <img
          src={imageUrl}
          alt={`${title} image`}
          className="aspect-video w-full object-cover object-center rounded-t-lg bg-foreground"
        />
      </div>

      <CardHeader className="px-4">
        <CardTitle className="truncate">
          {title}
        </CardTitle>

        <CardDescription className="truncate">
          {subtitle}
        </CardDescription>

        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground justify-between">

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <LucideClock className="h-3 w-3" />
              <span>{cookTime} minutes</span>
            </div>

            <div className="flex items-center gap-1">
              <LucideActivity className="h-3 w-3" />
              <span>{calories} cals</span>
            </div>

            <div className="flex items-center gap-1">
              <Gauge className="h-3 w-3" />
              <span>
                {difficulty.charAt(0).toUpperCase() +
                  difficulty.slice(1)}
              </span>
            </div>
          </div>

          <div>
            <Button
              variant="ghost"
              size="sm"
              className="data-[state=open]:bg-muted size-8 cursor-pointer"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </div>

        </div>
      </CardHeader>
    </Card>
  );
};

export default RecipeCardTemplate;
