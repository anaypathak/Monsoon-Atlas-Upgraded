import mongoose from "mongoose";

const dryRainfall = new mongoose.Schema({
  state: String,
  years: [Number],
  no_of_dry_days: [Number],
  Events: [Number],
  variability: [Number],
  max_rainfall_call: Number,
  min_rainfall_call: Number,
  coeffient_call: Number
});

const DryRainfallschema = mongoose.model("dry_state_rainfalls", dryRainfall);

export default DryRainfallschema;
