"use client";

import { Component, type ReactNode } from "react";
import { reportError } from "@/lib/report";

type Props = { where: string; children: ReactNode; fallback?: ReactNode };

/**
 * Keeps one broken extra (the 3D scene, a video layer, the diver) from taking the whole page with it.
 * If a child throws, it is reported and replaced by `fallback` (nothing by default); everything else keeps working.
 */
export default class Safe extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    reportError(error, { where: this.props.where });
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
