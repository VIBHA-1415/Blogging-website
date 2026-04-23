import { createSlice } from "@reduxjs/toolkit";
const initialState={
    user:[],
    loading: false,
    error: null,
    page:1,
    limit:5,
    totalUsers:0,
    totalPages:1,
    search:"",
    gender:"",
    sort:1,
};
const userSlice=createSlice({
    name:"user", 
    initialState,
    reducers:{
        fetchStart:(state)=>{
            state.loading=true;
            state.error=null;
        },
        fetchSuccess:(state,action)=>{
            state.loading=false;
            state.user=action.payload.user;
            state.totalUsers=action.payload.totalUsers;
            state.totalPages=action.payload.totalPages;
        },
        fetchError:(state,action)=>{
            state.loading=false;
            state.error=action.payload;
        },
        updateFilters:(state,action)=>{
            return{...state,...action.payload,page:1};
        },
        setPage:(state,action)=>{
            state.page=action.payload;
        },
        updateUserLocal:(state,action)=>{
            state.user=state.user.map(u=>
            (u.userId?._id || u._id)=== action.payload.id? {...u, ...action.payload.data}:u
            );
        },
        deleteUserLocal:(state,action)=>{
            state.user=state.user.filter(u=>(u.userId?._id || u._id)!==action.payload);
            state.totalUsers -=1;
        }
    },
});
export const{ fetchStart,fetchSuccess,fetchError,updateFilters,setPage,updateUserLocal,deleteUserLocal}=userSlice.actions;
export default userSlice.reducer;