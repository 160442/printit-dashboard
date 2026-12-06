import { api, resolveProtectedUrl } from "./client";
import type {
  AdminReviewInput,
  CreateQuoteInput,
  CustomRequest,
  CustomRequestList,
  Quote,
} from "@/types/api";

function normalizeRequest(request: CustomRequest): CustomRequest {
  return {
    ...request,
    preferredMaterial: request.preferredMaterial ?? null,
    preferredColor: request.preferredColor ?? null,
    measurements: request.measurements ?? null,
    attachments: (request.attachments ?? []).map((attachment) => ({
      ...attachment,
      contentUrl: resolveProtectedUrl(attachment.contentUrl),
    })),
  };
}

export async function listCustomRequests(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<CustomRequestList> {
  const { data } = await api.get<CustomRequestList>("/admin/custom-requests", {
    params: {
      page: Math.max(1, params?.page ?? 1),
      limit: Math.min(100, Math.max(1, params?.limit ?? 20)),
      ...(params?.status ? { status: params.status } : {}),
    },
  });
  return {
    ...data,
    data: (data.data ?? []).map(normalizeRequest),
    pagination: {
      page: Number(data.pagination?.page ?? 1),
      limit: Number(data.pagination?.limit ?? 20),
      total: Number(data.pagination?.total ?? 0),
    },
  };
}

export async function getCustomRequest(id: string): Promise<CustomRequest> {
  const { data } = await api.get<CustomRequest>(`/admin/custom-requests/${id}`);
  return normalizeRequest(data);
}

export async function reviewCustomRequest(
  id: string,
  body: AdminReviewInput
): Promise<CustomRequest> {
  const { data } = await api.patch<CustomRequest>(
    `/admin/custom-requests/${id}`,
    body
  );
  return normalizeRequest(data);
}

export async function createQuote(
  id: string,
  body: CreateQuoteInput
): Promise<Quote> {
  const { data } = await api.post<Quote>(
    `/admin/custom-requests/${id}/quotes`,
    body
  );
  return data;
}
