import mongoose from "mongoose";

const extremeRainfall = new mongoose.Schema({
 state : String,
grid_count: Number,
years : [Number],
});

const ExtremeRainfallschema = mongoose.model("extreme_state_rainfalls", extremeRainfall);

export default ExtremeRainfallschema;