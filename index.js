const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app=express();
const port=process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
console.log(process.env.DB_USER);
console.log(process.env.DB_PASS);


// food_website
// pass:nznK5Hie33mL6bWv



// const uri = `mongodb+srv://food_website:nznK5Hie33mL6bWv@cluster0.jpgqqnp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.jpgqqnp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const foodCollection=client.db('foodDB').collection('food');
    const foodRequestCollection=client.db('foodDB').collection('foodRequest');


    app.get('/add-food',async(req,res)=>{
      const {searchParams}=req.query;
      console.log(searchParams);
      let query={};
      if(searchParams){
        query={
          foodName
          :{$regex: searchParams, $options:"i"}};


      }
      

        const cursor=foodCollection.find(query);
        const result=await cursor.toArray();
        res.send(result);

    })
    app.get('/add-food/:id', async(req,res)=>{
      const id=req.params.id;
      const query={_id: new ObjectId(id)};
      const result=await foodCollection.findOne(query);
      res.send(result);
    })
  

    app.post('/add-food',async(req,res)=>{
        const newFood=req.body;
        console.log(newFood);
        const result= await foodCollection.insertOne(newFood);
        res.send(result);

    })

  const { ObjectId } = require("mongodb");

app.post('/request-food', async (req, res) => {
  const requestData = req.body;

  // convert _id into ObjectId if it exists
  if (requestData._id) {
    requestData._id = new ObjectId(requestData._id);
  }

  const result = await foodRequestCollection.insertOne(requestData);
  res.status(200).json(result);
});
app.get('/request-food', async (req, res) => {
  try {
      const result = await foodRequestCollection.find().toArray();
      res.status(200).json(result);
  } catch (error) {
      console.error('Error fetching requests:', error);
      res.status(500).json({ message: 'Server error', error: error.toString() });
  }
});

 




    app.put("/add-food/:id",async (req,res) => {
      const id =req.params.id;
      const {foodImage,foodName,location,quantity,date,notes


      }=req.body;
      const query={_id: new ObjectId(id)};
      const updateData={
        $set:{
          foodImage,foodName,location,quantity,date,notes
          

          

        }
      }
      const result=await foodCollection.updateOne(query,updateData
      )
      res.send(result);

      
      
    })

    app.delete('/add-food/:id',async(req,res)=>{
      const id=req.params.id;
      const query={_id: new ObjectId(id) }
      const result= await foodCollection.deleteOne(query);
      res.send(result);


    })





    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/',(req,res)=>{
    res.send('food server is getting hotter');

});

app.listen(port,()=>{
    console.log(`food server is running on port ${port}`)
});