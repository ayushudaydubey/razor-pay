const dotenv = require('dotenv')
dotenv.config();
const express  = require("express")
const app = express();
const Razorpay = require('razorpay');
const Payment = require('./models/payment');
const  connectToDb =  require('./config/db')


console.log(process.env.RAZORPAY_KEY_ID);

app.set("view engine","ejs")
app.use(express.json())
app.use(express.urlencoded({extended:true}))
connectToDb();


console.log(process.env.RAZORPAY_KEY_ID,
);
console.log(process.env.RAZORPAY_KEY_SECRET);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

app.get("/",(req,res)=>{
  res.render("index")
  
})

app.post('/create/orderId', async (req, res) => {
  console.log(req.body);
  const options = {
    amount: 5000 * 100, // amount in paise (not rupees)
    currency: "INR",
  };

  try {
    const order = await razorpay.orders.create(options);
    console.log("Order Created:", order); // Log the created order
    res.json(order);
    console.log(order.id);

    await Payment.create({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      status: 'pending',
    });

  } catch (error) {
    console.error("Error Creating Order:", error);
    res.status(500).json({ error: error.message });
  }
});


app.post('/api/payment/verify', async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET

  try {
    const { validatePaymentVerification } = require('./node_modules/razorpay/dist/utils/razorpay-utils.js')

    const result = validatePaymentVerification({ "order_id": razorpayOrderId, "payment_id": razorpayPaymentId }, signature, secret);
    if (result) {
      const payment = await Payment.findOne({ orderId: razorpayOrderId });
      payment.paymentId = razorpayPaymentId;
      payment.signature = signature;
      payment.status = 'completed';
      await payment.save();
      res.json({ status: 'success' });
    } else {
      res.status(400).send('Invalid signature');
    }
  } catch (error) {
    console.log(error);
    res.status(500).send('Error verifying payment');
  }
});

app.listen(3000,()=>{

console.log("server start ");

})