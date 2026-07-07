import Link from "next/link";
import { Plus } from "lucide-react"; // Highly recommended for clean icon integration

export default function TopBar({ crumb }) {
	return (
		<header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
			<div className="container flex h-14 max-w-screen-2xl items-center justify-between">
				{/* Left Side: Brand & Breadcrumb */}
				<div className="flex items-center gap-2 text-sm font-medium">
					<Link
						href="/admin"
						className="font-semibold tracking-tight text-foreground transition-colors hover:text-foreground/80"
					>
						Form Builder
					</Link>

					{crumb && (
						<div className="flex items-center gap-2 text-muted-foreground">
							<span className="text-border">/</span>
							<span className="truncate max-w-50">{crumb}</span>
						</div>
					)}
				</div>

				{/* Right Side: Action Button */}

				<div className="flex items-center justify-end">
					<Link
						href="/admin/forms/new"
						className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
					>
						<Plus className="h-4 w-4" />
						New Form
					</Link>
				</div>
			</div>
		</header>
	);
}
