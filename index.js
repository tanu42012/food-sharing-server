const express = require('express');
const cors = require('cors');
require('dotenv').config();
const jwt=require('jsonwebtoken');
const cookieParser=require('cookie-parser');

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app=express();
const port=process.env.PORT || 3000;

// middleware

app.use(cors(
  {
  origin:["https://food-sharing-web.web.app"],
  credentials:true
}
 
  
));
app.use(express.json());
app.use(cookieParser());
console.log(process.env.DB_USER);
console.log(process.env.DB_PASS);


// food_website
// pass:nznK5Hie33mL6bWv




// const uri = `mongodb+srv://food_website:nznK5Hie33mL6bWv@cluster0.jpgqqnp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const logger=(req,res,next)=>{
  console.log('inside the logger middleware');
  next();


}
const verifyToken=(req,res,next)=>{
  const token=req?.cookies?.token;
  console.log('cookie in the middleware', token)

  if(!token){
    return res.status(401).send({message:'unauthorized access'})
  }
  // verify
  jwt.verify(token,process.env.JWT_ACCESS_SECRET,(err,decoded)=>{
    if(err){
      return res.status(401).send({message:'unauthorized access'})
    }
    req.decoded=decoded;
    // console.log(decoded);
    next();
  })


  
}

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
    // await client.connect();

    const foodCollection=client.db('foodDB').collection('food');
    const foodRequestCollection=client.db('foodDB').collection('foodRequest');

    // jwt token related api
    app.post('/jwt',async(req,res)=>{
      const userData=req.body;
      
      const token=jwt.sign(userData,process.env.JWT_ACCESS_SECRET,{expiresIn:'1d'});

      // set token in the cookies
      res.cookie('token',token,{
        httpOnly:true,
        secure: false
      })



      res.send({success:true});
        
      

    })
   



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
    // app.get('/add-food', async (req, res) => {
    //   try {
    //     const { searchParams } = req.query;
    //     console.log('Search Params:', searchParams);
    
    //     // Step 1: Get all requested food names
    //     const requestedFoods = await foodRequestCollection.find().toArray();
    //     const requestedFoodNames = requestedFoods.map(food => food.foodName);
    
    //     // Step 2: Build query to exclude requested foods
    //     let query = {
    //       foodName: { $nin: requestedFoodNames }
    //     };
    
    //     // Step 3: Add search filtering if present
    //     if (searchParams) {
    //       query.foodName = {
    //         $nin: requestedFoodNames,
    //         $regex: searchParams,
    //         $options: 'i'
    //       };
    //     }
    
    //     // Step 4: Query unrequested foods
    //     const cursor = foodCollection.find(query);
    //     const result = await cursor.toArray();
    
    //     res.status(200).send(result);
    //   } catch (error) {
    //     console.error('Error fetching unrequested foods:', error);
    //     res.status(500).json({ message: 'Server error', error: error.toString() });
    //   }
    // });


   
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

  // const { ObjectId } = require("mongodb");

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
app.get('/request-food-email',logger, verifyToken,async (req,res)=>{
  const email=req.query.email;
  console.log('req header',req.headers);
  // console.log('inside request api', req.cookies);
  if(email!==req.decoded.email){
    return res.status(403).send({message:'forbidden access'});
  }

  const query={
    
    userEmail:email
  }
  const result=await foodRequestCollection.find(query).toArray();
  console.log(result);
  res.send(result);



})

 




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
    // await client.db("admin").command({ ping: 1 });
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