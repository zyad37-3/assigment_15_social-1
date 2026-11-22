import {z} from "zod";
import { acceptFriendRequest, followSchema, sendFriendRequest, updateSchema } from "../user.validation";
 export type UpdateDto = z.infer<ReturnType<typeof updateSchema>>["body"]    
 export type followDto = z.infer<ReturnType<typeof followSchema>>["params"]    
 export type sendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>["body"]    
 export type AcceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>["params"]    
