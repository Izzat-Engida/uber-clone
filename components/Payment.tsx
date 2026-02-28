import { View, Text,Alert,Image } from 'react-native'
import React,{use, useState} from 'react'
import CustomButton from './CustomButton'
import {router} from 'expo-router'
import Modal  from 'react-native-modal';
import * as WebBrowser from 'expo-web-browser';
import { images } from '@/constants';
import { useLocationStore } from '@/store';
import { PaymentProps } from '@/types/type';
import { useAuth } from '@clerk/clerk-expo';
const Payment = ({
    fullName,
    email,
    amount,
    driverId,
    rideTime,
}:PaymentProps) => {
    const {userId}=useAuth()
    const [sucess,setSucess]=useState(false)
    const chapaSecret = process.env.EXPO_PUBLIC_CHAPA_SECRET;
    console.log("KEY:", chapaSecret);
    const chapaPublic=process.env.EXPO_PUBLIC_CHAPA
    const{
        userAddress,
        userLongitude,
        userLatitude,
        destinationAddress,
        destinationLongitude,
        destinationLatitude

    }=useLocationStore()
    const paymentSheet=async ()=>{
        const checkoutUrl=await initializaePayment()
        if(!checkoutUrl) return;
        await WebBrowser.openBrowserAsync(checkoutUrl)

        await createRide();
        setSucess(true)
    }
    const initializaePayment=async ()=>{
        try{
            const res=await fetch("https://api.chapa.co/v1/transaction/initialize",{
                method:"POST",
                headers:{
                    Authorization:`Bearer ${chapaSecret}`,
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    amount:String(Math.max(1, Number(amount))),
                    currency:"ETB",
                    email:email,
                    first_name:fullName,
                    last_name:"user",
                    tx_ref:"tx- "+Date.now(),
                    return_url:"https://google.com",
                })
            })
            const data=await res.json()
            console.log(data)
            if(data.status==="success"){
                return data.data.checkout_url
            }else{
                Alert.alert("Initialization failed");
                return null
            }
        }catch(err){
            Alert.alert("Payment Error");
                return null
        }
    }
    const createRide=async ()=>{

    await fetch("/(api)/ride/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        origin_address: userAddress,
        destination_address: destinationAddress,
        origin_latitude: userLatitude,
        origin_longitude: userLongitude,
        destination_latitude: destinationLatitude,
        destination_longitude: destinationLongitude,
        ride_time: rideTime.toFixed(0),
        fare_price: parseInt(amount),
        payment_status: "paid",
        driver_id: driverId,
        user_id: userId,
      }),
    });
    }
  return (
    <>
      <CustomButton title={"Confirm Pay"} style={{marginHorizontal:10}} onPress={paymentSheet} />
      <Modal
      isVisible={sucess}
      onBackdropPress={() => setSucess(false)}
      >
        <View style={{display:"flex",flexDirection:"column", justifyContent:"center", alignItems:"center",backgroundColor:"white",padding:22,borderRadius:30}}>
            <Image source={images.check} style={{width:100,height:100, marginTop:20}}/>
            <Text style={{fontSize:22,textAlign:"center",marginTop:20}}>
                Booking placed successfully
            </Text>
            <Text style={{fontSize:16,textAlign:"center",marginTop:15}}>
                Your ride has been successfully booked.
            </Text>
            <CustomButton
            title="Go Home"
            onPress={()=>{
                setSucess(false)
                router.replace("/(root)/(tabs)/home")
            }}
            style={{marginTop:20}}
            />
        </View>

      </Modal>
    </>
  )
}

export default Payment