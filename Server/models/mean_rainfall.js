import mongoose from "mongoose";

const meanRainfall = new mongoose.Schema({
  state: String,
  years: [Number],
  mean: [Number],
  rainfall: [Number],
  variability: [Number],
  max_rainfall_call: Number,
  min_rainfall_call: Number,
  annual_rainfall: Number,
  coeffient_call: Number
});

const MeanRainfallschema = mongoose.model("mean_average_rainfall_years", meanRainfall);

export default MeanRainfallschema;