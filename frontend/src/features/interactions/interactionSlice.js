import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { apiClient, getApiErrorMessage } from "../../api/client";

const initialFormState = {
  hcp_name: "",
  interaction_type: "Meeting",
  date_time: "",
  topics_discussed: "",
  notes: "",
  materials_shared: "",
  samples_distributed: "",
  sentiment: "Neutral",
  outcomes: "",
  follow_up: ""
};

const initialState = {
  items: [],
  status: "idle",
  error: null,
  form: initialFormState
};

export const fetchInteractions = createAsyncThunk(
  "interactions/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await apiClient.get("/interactions");
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

export const createInteraction = createAsyncThunk(
  "interactions/create",
  async (payload, { rejectWithValue }) => {
    const body = {
      ...payload,
      date_time: payload.date_time,
      topics_discussed: payload.topics_discussed
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      materials_shared: payload.materials_shared
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      samples_distributed: payload.samples_distributed
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    };

    try {
      return await apiClient.post("/interactions", body);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

const interactionSlice = createSlice({
  name: "interactions",
  initialState,
  reducers: {
    updateFormField(state, action) {
      const { key, value } = action.payload;
      state.form[key] = value;
    },
    resetForm(state) {
      state.form = initialFormState;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Failed to load interactions";
      })
      .addCase(createInteraction.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = [action.payload, ...state.items];
        state.form = initialFormState;
        state.error = null;
      })
      .addCase(createInteraction.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Failed to save interaction";
      });
  }
});

export const { updateFormField, resetForm } = interactionSlice.actions;
export default interactionSlice.reducer;
