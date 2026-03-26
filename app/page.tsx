import Image from "next/image";
import Header from "./components/layout/Header"
import  Sidebar from "./components/layout/Sidebar"
// import {middleware} from "./middleware"

export default function Home() {
  return (
    <div>
      <Header/>
      < Sidebar/>      
    </div>
  );
}
