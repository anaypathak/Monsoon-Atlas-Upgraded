import mongoose, { Model } from "mongoose";

const taylor_metric = new mongoose.Schema({
 Model : String,
 Correlation:Number,
 MAE:Number,
 RMSE:Number,
 Bias:Number,
 Std:Number
});

const TaylorMetricSchema = mongoose.model("taylor_metrics", taylor_metric);

export default TaylorMetricSchema;