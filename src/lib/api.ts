const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8080/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      msg = data.message || data.error || msg;
    } catch {
      try { msg = (await res.text()) || msg; } catch { /* ignore */ }
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const api = {
  get: <T>(p: string) => request<T>(p),
  post: <T>(p: string, body?: unknown) => request<T>(p, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T>(p: string, body?: unknown) => request<T>(p, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  del: <T>(p: string) => request<T>(p, { method: "DELETE" }),
};

export type Role = "CUSTOMER" | "ADMIN";

export interface UserDto { id: number; name: string; email: string; role: Role; }
export interface VehicleDto { id: number; plateNumber: string; type: string; brand: string; ownerId: number; ownerName?: string; }
export interface ParkingSlotDto { slotNumber: string; type: string; status: "AVAILABLE" | "OCCUPIED"; }
export interface ParkingRecordDto {
  id: number; vehicleId: number; vehiclePlateNumber: string;
  slotNumber: string; entryTime: string; exitTime?: string | null; fee?: number | null;
}
export interface FeedbackDto { id: number; userId: number; userName: string; message: string; rating: number; date: string; }

export const usersApi = {
  register: (b: { name: string; email: string; password: string; role: Role }) => api.post<UserDto>("/users/register", b),
  login: (b: { email: string; password: string }) => api.post<UserDto>("/users/login", b),
  all: () => api.get<UserDto[]>("/users/"),
};

export const vehiclesApi = {
  add: (b: { plateNumber: string; type: string; brand: string; ownerId: number }) => api.post<VehicleDto>("/vehicles/", b),
  forUser: (id: number) => api.get<VehicleDto[]>(`/vehicles/user/${id}`),
  all: () => api.get<VehicleDto[]>("/vehicles/"),
  remove: (id: number) => api.del<{ message: string }>(`/vehicles/${id}`),
};

export const parkingApi = {
  addSlot: (b: { slotNumber: string; type: string }) => api.post<ParkingSlotDto>("/parking/slots", b),
  allSlots: () => api.get<ParkingSlotDto[]>("/parking/slots"),
  availableSlots: () => api.get<ParkingSlotDto[]>("/parking/slots/available"),
  deleteSlot: (n: string) => api.del<unknown>(`/parking/slots/${n}`),
  park: (b: { vehicleId: number; slotNumber: string }) => api.post<ParkingRecordDto>("/parking/park", b),
  exit: (vehicleId: number) => api.post<ParkingRecordDto>(`/parking/exit/${vehicleId}`),
  userHistory: (uid: number) => api.get<ParkingRecordDto[]>(`/parking/history/user/${uid}`),
  globalHistory: () => api.get<ParkingRecordDto[]>("/parking/history"),
};

export const feedbackApi = {
  submit: (b: { userId: number; message: string; rating: number }) => api.post<FeedbackDto>("/feedback/", b),
  all: () => api.get<FeedbackDto[]>("/feedback/"),
  remove: (id: number) => api.del<unknown>(`/feedback/${id}`),
};
