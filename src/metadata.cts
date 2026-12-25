/** Explicit caller metadata for endpoints with a restricted header contract. */
export interface RequestMetadata {
    /** Supply a local constant. Never copy a client's identity into a service request. */
    productName?: string;
    platformName?: string;
    platformType?: string;
    /** Content language and discovery market are independent, untrusted hints. */
    contentLanguage?: string;
    discoveryRegion?: string;
    /** Existing correlation ID, subject to the service-utils request ID policy. */
    requestId?: string | undefined;
}

/** Additional opt-in names for HTTP servers that grant cross-origin access. */
export const METADATA_HEADER_NAMES = ["contentLanguage", "discoveryRegion", "x-request-id"] as const;

/**
 * Build only the declared metadata. Use alongside an existing request's
 * credentials and content type, including when injecting a test transport.
 * Never forward raw inbound headers. Invalid identity configuration throws,
 * while malformed optional hints are dropped independently.
 */
export function metadataHeaders(input: RequestMetadata): Record<string, string> {
    const result: Record<string, string> = {};
    for (const key of ["productName", "platformName", "platformType"] as const) {
        const value = input[key];
        if (value === undefined) continue;
        if (typeof value !== "string" || !/^[a-zA-Z0-9@._/ -]{1,128}$/.test(value) || value.trim() !== value) {
            throw new TypeError("Invalid Bigfoot caller metadata");
        }
        result[key] = value;
    }
    const { contentLanguage, discoveryRegion, requestId } = input;
    if (typeof contentLanguage === "string" && /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-[A-Z]{2}|-\d{3})?$/.test(contentLanguage)) {
        result.contentLanguage = contentLanguage;
    }
    if (typeof discoveryRegion === "string" && /^[A-Z]{2}$/.test(discoveryRegion)) {
        result.discoveryRegion = discoveryRegion;
    }
    if (typeof requestId === "string" && /^[A-Za-z0-9._:-]{8,64}$/.test(requestId)) {
        result["x-request-id"] = requestId;
    }
    return result;
}
