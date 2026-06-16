import mongoose from "mongoose";

export const dbconnection = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URI ,
            {
                dbName : "PORTER"
            }
        )
         console.log(`DataBase Succefully Connected `)
    } catch (error) {
        console.error(`While Error in Connection ${error}`)
    }
}