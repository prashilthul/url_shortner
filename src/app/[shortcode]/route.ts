import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { withRedirectTiming } from "@/lib/metrics";

export const GET = withRedirectTiming(handleGET);

function renderErrorHtml(title: string, message: string, code: number) {
	const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} — TINYPATH</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            background-color: #0b0d17;
            color: #f1f5f9;
            font-family: system-ui, -apple-system, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 1.5rem;
        }
        .card {
            max-width: 440px;
            width: 100%;
            background-color: #141724;
            border: 1px solid #222738;
            border-radius: 8px;
            padding: 2.25rem 2rem;
            text-align: center;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
        }
        .code-badge {
            font-family: monospace;
            font-size: 11px;
            font-weight: 600;
            color: #f43f5e;
            background: rgba(244, 63, 94, 0.1);
            border: 1px solid rgba(244, 63, 94, 0.3);
            padding: 4px 10px;
            border-radius: 4px;
            text-transform: uppercase;
        }
        h1 {
            font-size: 2.25rem;
            margin: 1.25rem 0 0.5rem 0;
            color: #ffffff;
        }
        p {
            font-size: 0.875rem;
            color: #94a3b8;
            line-height: 1.6;
            margin-bottom: 2rem;
        }
        .btn {
            display: inline-block;
            font-size: 0.875rem;
            font-weight: 600;
            color: #ffffff;
            background-color: #6366f1;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            text-decoration: none;
            border: 1px solid #6366f1;
        }
    </style>
</head>
<body>
    <div class="card">
        <span class="code-badge">[HTTP ${code}] ${title}</span>
        <h1>Link Unavailable</h1>
        <p>${message}</p>
        <a href="/" class="btn">Return to Homepage →</a>
    </div>
</body>
</html>`;

	return new NextResponse(html, {
		status: code,
		headers: { "Content-Type": "text/html" },
	});
}

function isBotUserAgent(ua?: string): boolean {
	if (!ua) return false;
	const botRegex = /bot|crawler|spider|slurp|facebookexternalhit|pingdom|curl|wget|python-requests/i;
	return botRegex.test(ua);
}

async function handleGET(
	request: NextRequest,
	{ params }: { params: Promise<{ shortcode: string }> }
) {
	try {
		const { shortcode } = await params;

		if (!shortcode) {
			return renderErrorHtml("Invalid Shortcode", "The shortcode parameter was not provided.", 400);
		}

		const link = await prisma.link.findUnique({
			where: { shortCode: shortcode },
		});

		if (!link || link.deletedAt) {
			return renderErrorHtml(
				"Link Deleted or Removed",
				"The short link you are trying to access has been deleted or removed by its owner.",
				404
			);
		}

		if (!link.isActive) {
			return renderErrorHtml(
				"Link Deactivated",
				"This short link is currently inactive.",
				404
			);
		}

		if (link.expiresAt && link.expiresAt < new Date()) {
			return renderErrorHtml(
				"Link Expired",
				"This short link reached its expiration limit and is no longer active.",
				410
			);
		}

		const userAgent = request.headers.get("user-agent") || undefined;
		const referer = request.headers.get("referer") || undefined;
		const ipAddress = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || undefined;
		const country = request.headers.get("cf-ipcountry") || request.headers.get("x-country-code") || request.headers.get("x-vercel-ip-country") || undefined;

		const isBot = isBotUserAgent(userAgent);

		// Non-blocking async click recording (skips incrementing for automated bots/crawlers)
		if (!isBot) {
			void (async () => {
				try {
					await prisma.$transaction([
						prisma.click.create({
							data: {
								linkId: link.id,
								userAgent,
								referer,
								ipAddress,
								country,
							},
						}),
						prisma.link.update({
							where: { id: link.id },
							data: {
								clickCount: { increment: 1 },
							},
						}),
					]);
				} catch (err) {
					console.error("Async click logging error:", err);
				}
			})();
		}

		// Ensure destination URL has https:// prefix
		let destination = link.originalUrl;
		if (!/^https?:\/\//i.test(destination)) {
			destination = `https://${destination}`;
		}

		return NextResponse.redirect(destination, 302);
	} catch (error) {
		console.error("Redirect error:", error);
		return renderErrorHtml("Server Error", "An unexpected error occurred while processing the redirect.", 500);
	}
}
