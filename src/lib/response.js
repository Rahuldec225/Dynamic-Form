import { NextResponse } from "next/server";

/**
 * Consistent success envelope used across every endpoint.
 * { success: true, message, data }
 */
export function success(data = null, message = "", status = 200) {
  return NextResponse.json({ success: true, message, data }, { status });
}

/**
 * Consistent error envelope used across every endpoint.
 * { success: false, message }
 */
export function failure(message = "Something went wrong", status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}
