"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ApiTestState = "idle" | "running" | "captured" | "unexpected";

class ShowcaseFrontendError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ShowcaseFrontendError";
	}
}

export default function Page() {
	const [isConnected, setIsConnected] = useState(true);
	const [apiTestState, setApiTestState] = useState<ApiTestState>("idle");
	const [note, setNote] = useState<string>("");

	useEffect(() => {
		let isMounted = true;

		async function checkConnectivity() {
			const result = await Sentry.diagnoseSdkConnectivity();
			if (isMounted) {
				setIsConnected(result !== "sentry-unreachable");
			}
		}

		Sentry.logger.info("Sentry showcase loaded");
		checkConnectivity();

		return () => {
			isMounted = false;
		};
	}, []);

	const statusBadge = useMemo(() => {
		if (isConnected) {
			return {
				text: "SDK Connectivity: reachable",
				className: "border-emerald-600/30 bg-emerald-500/20 text-emerald-100",
			};
		}

		return {
			text: "SDK Connectivity: unreachable",
			className: "border-amber-600/30 bg-amber-500/20 text-amber-100",
		};
	}, [isConnected]);

	async function runApiFailureTest() {
		setApiTestState("running");
		setNote("");

		try {
			await Sentry.startSpan(
				{
					name: "Showcase API failure check",
					op: "http.client",
				},
				async () => {
					const response = await fetch("/api/sentry-example-api");

					if (!response.ok) {
						setApiTestState("captured");
						setNote("Backend error route executed. Check Sentry Issues for a new event.");
						return;
					}

					setApiTestState("unexpected");
					setNote("The API route returned success unexpectedly. Verify route behavior.");
				},
			);
		} catch (error) {
			setApiTestState("captured");
			setNote("Backend error route threw as expected. Check Sentry Issues for the event.");
			Sentry.captureException(error);
		}
	}

	function captureFrontendException() {
		const error = new ShowcaseFrontendError(
			"This is a manual frontend exception from the Sentry showcase page.",
		);
		Sentry.captureException(error);
		setNote("Frontend exception captured. Check Sentry Issues for ShowcaseFrontendError.");
	}

	function captureMessage() {
		Sentry.captureMessage("Sentry showcase custom message", "info");
		setNote("Custom message sent. Check Sentry events for an info-level message.");
	}

	return (
		<main className="relative isolate min-h-screen overflow-hidden bg-slate-950 text-slate-100">
			<div className="pointer-events-none absolute inset-0 opacity-60">
				<div className="absolute -top-24 left-10 h-72 w-72 rounded-full bg-cyan-500/25 blur-3xl" />
				<div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl" />
				<div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-lime-500/15 blur-3xl" />
			</div>

			<section className="relative mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-16 md:py-24">
				<header className="space-y-4">
					<p className="inline-flex items-center rounded-full border border-cyan-600/30 bg-cyan-500/15 px-3 py-1 text-xs uppercase tracking-[0.18em] text-cyan-200">
						Observability Demo
					</p>
					<h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
						Sentry is wired into this Next.js app.
					</h1>
					<p className="max-w-2xl text-base text-slate-300 md:text-lg">
						Use the actions below to generate frontend errors, backend exceptions, and
						custom messages so you can verify that events appear in your Sentry project.
					</p>
					<p
						className={`inline-flex w-fit rounded-full border px-3 py-1 text-sm ${statusBadge.className}`}
					>
						{statusBadge.text}
					</p>
				</header>

				<div className="grid gap-4 md:grid-cols-2">
					<article className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 backdrop-blur-sm">
						<h2 className="text-xl font-medium">Frontend Exception</h2>
						<p className="mt-2 text-sm text-slate-300">
							Sends a captured exception from the browser with a dedicated error name.
						</p>
						<button
							type="button"
							onClick={captureFrontendException}
							disabled={!isConnected}
							className="mt-5 rounded-lg bg-cyan-400 px-4 py-2 font-medium text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
						>
							Capture Frontend Exception
						</button>
					</article>

					<article className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 backdrop-blur-sm">
						<h2 className="text-xl font-medium">Backend Exception</h2>
						<p className="mt-2 text-sm text-slate-300">
							Calls the sample API route that intentionally throws so Sentry records a
							server-side issue.
						</p>
						<button
							type="button"
							onClick={runApiFailureTest}
							disabled={!isConnected || apiTestState === "running"}
							className="mt-5 rounded-lg bg-rose-400 px-4 py-2 font-medium text-slate-950 transition hover:bg-rose-300 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
						>
							{apiTestState === "running" ? "Running API Test..." : "Trigger Backend Error"}
						</button>
					</article>

					<article className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 backdrop-blur-sm">
						<h2 className="text-xl font-medium">Custom Message Event</h2>
						<p className="mt-2 text-sm text-slate-300">
							Sends an info-level message to confirm custom event ingestion.
						</p>
						<button
							type="button"
							onClick={captureMessage}
							disabled={!isConnected}
							className="mt-5 rounded-lg bg-lime-300 px-4 py-2 font-medium text-slate-950 transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
						>
							Send Custom Message
						</button>
					</article>

					<article className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 backdrop-blur-sm">
						<h2 className="text-xl font-medium">Full Example Page</h2>
						<p className="mt-2 text-sm text-slate-300">
							Open the dedicated Sentry sample page that triggers frontend and backend
							behavior together.
						</p>
						<Link
							href="/sentry-example-page"
							className="mt-5 inline-flex rounded-lg bg-slate-200 px-4 py-2 font-medium text-slate-950 transition hover:bg-white"
						>
							Open Sentry Example Route
						</Link>
					</article>
				</div>

				<section className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5 text-sm text-slate-300">
					<h3 className="text-base font-semibold text-slate-100">Verification Notes</h3>
					<p className="mt-2">
						After triggering an action, open your Sentry project and confirm incoming
						events under Issues and Performance.
					</p>
					{note ? <p className="mt-2 text-cyan-200">{note}</p> : null}
				</section>
			</section>
		</main>
	);
}
