import mongoose from 'mongoose';

class MongoDB {
  async connect(url) {
    try {
      await mongoose.connect(url);
      console.log('MongoDB connected successfully');
      return true;
    } catch (error) {
      console.error('Database connection error:', error);
      return false;
    }
  }

 async getData(schema, query) {
    try {
      const data = await schema.find(query);
      return data;
    } catch (error) {
      console.error('Error fetching data from MongoDB:', error);
      return null;
    }
  }
}

const mongoDB = new MongoDB();
export default mongoDB;
