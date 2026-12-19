import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

/** Marks figures that come from the mock layer, never from a backend */
export function SampleDataBadge({ label = "Sample data" }: { label?: string }) {
    return (
        <Badge
            variant="outline"
            className="border-dashed text-muted-foreground"
        >
            {label}
        </Badge>
    );
}
