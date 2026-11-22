import { followModel, PostModel } from "../../db/model";
import { IFollow } from "../interface";
import { DataBaseRepository } from "./base.repository";



export class FollowRepository extends DataBaseRepository<IFollow> {
    constructor() {
        super(followModel)
    }}
