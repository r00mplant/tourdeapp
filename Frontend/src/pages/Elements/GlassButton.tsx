import { Button } from "@glinui/ui";

interface GlassButton {
    children: React.ReactNode;
    className?: string;


}

export default function GlassButton({
    children,
    className=","
}: GlassButton) {
    return (
        <Button
        variant="glass"
        className={className}>
            {children}
        </Button>
    );
}