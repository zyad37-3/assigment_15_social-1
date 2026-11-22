import { FriendModel } from "../../db/model/friend.model";
import {  IFriend } from "../interface";
import { DataBaseRepository } from "./base.repository";



export class FriendRepository extends DataBaseRepository<IFriend> {
    constructor() {
        super(FriendModel)
    }}
