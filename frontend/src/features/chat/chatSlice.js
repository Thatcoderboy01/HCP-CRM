import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { apiClient, getApiErrorMessage } from "../../api/client";

const initialState = {
  messages: [],
  input: "",
  preview: null,
  status: "idle",
  error: null,
  lastUserText: null
};

export const parseChat = createAsyncThunk(
  "chat/parse",
  async (text, { rejectWithValue }) => {
    try {
      return await apiClient.post("/ai/parse", { text });
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

export const logChatInteraction = createAsyncThunk(
  "chat/log",
  async (text, { rejectWithValue }) => {
    try {
      return await apiClient.post("/ai/log", { text });
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setInput(state, action) {
      state.input = action.payload;
    },
    setLastUserText(state, action) {
      state.lastUserText = action.payload;
    },
    addMessage(state, action) {
      state.messages.push(action.payload);
    },
    upsertMessage(state, action) {
      const nextMessage = action.payload;
      const index = state.messages.findIndex((message) => message.id === nextMessage.id);
      if (index >= 0) {
        state.messages[index] = nextMessage;
      } else {
        state.messages.push(nextMessage);
      }
    },
    removeMessage(state, action) {
      state.messages = state.messages.filter((message) => message.id !== action.payload);
    },
    clearPreview(state) {
      state.preview = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(parseChat.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(parseChat.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.preview = action.payload;
        state.error = null;
      })
      .addCase(parseChat.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload || action.error.message || "Failed to parse the interaction";
      })
      .addCase(logChatInteraction.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(logChatInteraction.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.preview = action.payload;
        state.lastUserText = null;
        state.error = null;
      })
      .addCase(logChatInteraction.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Failed to log the interaction";
      });
  }
});

export const {
  addMessage,
  clearPreview,
  removeMessage,
  setInput,
  setLastUserText,
  upsertMessage
} = chatSlice.actions;
export default chatSlice.reducer;
