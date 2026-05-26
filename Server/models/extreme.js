import mongoose from "mongoose";

const extremeRainfall = new mongoose.Schema({
  state: String,
  years: [Number],
  grid_count: [Number],
  variability: [Number],
  max_rainfall_call: Number,
  min_rainfall_call: Number,
  coeffient_call: Number
});

const ExtremeRainfallschema = mongoose.model("extreme_state_rainfalls", extremeRainfall);

export default ExtremeRainfallschema;