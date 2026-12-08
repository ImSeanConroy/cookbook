"use client";

import {
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    Clock,
    Loader2,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { useModal } from "@/context/modal-context";
import { useRecipeModal } from "@/context/recipe-modal-context";
import { useRecipeLogs } from "@/hooks/queries/use-recipe-log-queries";
import {
    COOKING_RESULT_LABELS,
    type CookingResult,
} from "@/components/forms/log-entry-form.schema";
import InfoState from "../other/info-state";

const getResultStyle = (result: CookingResult) => {
    if (result === "perfect" || result === "success") {
        return { variant: "default" as const, icon: CheckCircle2 };
    }
    if (result === "failed" || result === "burnt") {
        return { variant: "destructive" as const, icon: AlertCircle };
    }
    return { variant: "secondary" as const, icon: Clock };
};

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const CookingHistory = () => {
    const { onOpen } = useModal();
    const { isOpen, data } = useRecipeModal();
    const recipeId = isOpen ? data?.recipeId : undefined;

    const { data: logs = [], isPending, error: queryError } = useRecipeLogs(recipeId);
    const isLoading = !!recipeId && isPending;
    const error = queryError?.message ?? null;

    return (
        <Card className="shadow-2xs rounded-lg xl:col-span-2">
            <CardContent className="space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <h3 className="text-xl font-semibold">
                            Cooking History
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Keep track of your attempts and improvements
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => onOpen("createLogEntry")}
                        disabled={!recipeId || isLoading}
                        className="shrink-0"
                    >
                        <Plus className="size-4" />
                        <span className="sr-only">Add log entry</span>
                    </Button>
                </div>

                {isLoading && (
                    <InfoState
                        title="Loading cooking history..."
                        description="Please wait while we load your past attempts."
                        Icon={Loader2}
                        spinner
                        fullScreen={false}
                    />
                )}

                {!isLoading && error && (
                    <InfoState
                        title="Failed to load cooking history"
                        description={error}
                        Icon={AlertCircle}
                        fullScreen={false}
                    />
                )}

                {!isLoading && !error && logs.length === 0 && (
                    <InfoState
                        title="No cooking history"
                        description="Record your first attempt and keep track of how this recipe turns out."
                        Icon={CalendarDays}
                        fullScreen={false}
                    />
                )}

                {/* History entries */}
                {!isLoading && !error && logs.length > 0 && (
                    <div>
                        {logs.map((log) => {
                            const resultStyle = getResultStyle(log.cookingResult);
                            const ResultIcon = resultStyle.icon;

                            return (
                                <div key={log.id} className="relative">
                                    <Separator className="opacity-50" />

                                    <div className="py-4 space-y-3">
                                        {/* Result and date */}
                                        <div className="flex flex-row items-start justify-between gap-3">
                                            <div className="flex flex-row items-start gap-4 min-w-0">
                                                <Badge
                                                    variant={resultStyle.variant}
                                                    className="gap-1.5 capitalize shrink-0"
                                                >
                                                    <ResultIcon className="size-3.5" />
                                                    {COOKING_RESULT_LABELS[log.cookingResult] ??
                                                        log.cookingResult}
                                                </Badge>

                                                {log.note ? (
                                                    <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap wrap-break-word min-w-0">
                                                        {log.note}
                                                    </p>
                                                ) : (
                                                    <p className="text-sm italic text-muted-foreground">
                                                        No notes added.
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-row gap-3 shrink-0">
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <CalendarDays className="size-3.5" />
                                                    <time dateTime={log.createdAt}>
                                                        {formatDate(log.createdAt)}
                                                    </time>
                                                </div>

                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="data-[state=open]:bg-muted size-8 cursor-pointer"
                                                        >
                                                            <MoreHorizontal className="size-4" />
                                                            <span className="sr-only">Open menu</span>
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent align="end" className="w-40">
                                                        <DropdownMenuItem
                                                            className="cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                onOpen("editLogEntry", { logEntry: log });
                                                            }}
                                                        >
                                                            <Pencil className="size-4" />
                                                            Edit
                                                        </DropdownMenuItem>

                                                        <DropdownMenuSeparator />

                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            className="cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                onOpen("deleteLogEntry", { logEntry: log });
                                                            }}
                                                        >
                                                            <Trash2 className="size-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default CookingHistory;
