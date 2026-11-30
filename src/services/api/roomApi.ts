import { apiSlice } from "./apiSlice";
import type {
  ApiResponse,
  CreateRoomRequest,
  JoinRoomRequest,
  RoomData,
  UpdateSettingsRequest,
} from "@/types/api";

export const roomApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRoom: builder.mutation<ApiResponse<RoomData>, CreateRoomRequest>({
      query: (body) => ({
        url: "/rooms/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Room"],
    }),

    joinRoom: builder.mutation<ApiResponse<RoomData>, JoinRoomRequest>({
      query: (body) => ({
        url: "/rooms/join",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Room"],
    }),

    getRoom: builder.query<ApiResponse<RoomData>, string>({
      query: (code) => `/rooms/${encodeURIComponent(code)}`,
      providesTags: (_result, _error, code) => [{ type: "Room", id: code }],
    }),

    updateSettings: builder.mutation<
      ApiResponse<RoomData>,
      { code: string; settings: UpdateSettingsRequest }
    >({
      query: ({ code, settings }) => ({
        url: `/rooms/${encodeURIComponent(code)}/settings`,
        method: "PATCH",
        body: settings,
      }),
      invalidatesTags: (_result, _error, { code }) => [{ type: "Room", id: code }],
    }),

    updatePlayerRole: builder.mutation<
      ApiResponse<RoomData>,
      { code: string; playerId: number; role: string; ready?: boolean }
    >({
      query: ({ code, playerId, role, ready }) => ({
        url: `/rooms/${encodeURIComponent(code)}/players/${playerId}/role`,
        method: "PATCH",
        body: { role, ready },
      }),
      invalidatesTags: (_result, _error, { code }) => [{ type: "Room", id: code }],
    }),

    updatePlayerReady: builder.mutation<
      ApiResponse<RoomData>,
      { code: string; playerId: number; ready: boolean }
    >({
      query: ({ code, playerId, ready }) => ({
        url: `/rooms/${encodeURIComponent(code)}/players/${playerId}/ready`,
        method: "PATCH",
        body: { ready },
      }),
      invalidatesTags: (_result, _error, { code }) => [{ type: "Room", id: code }],
    }),
  }),
});

export const {
  useCreateRoomMutation,
  useJoinRoomMutation,
  useGetRoomQuery,
  useUpdateSettingsMutation,
  useUpdatePlayerRoleMutation,
  useUpdatePlayerReadyMutation,
} = roomApi;
