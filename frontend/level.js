/*
Javascript source file responsible for handling map rendering
*/

import { fetchLevelById } from "./api.js"

export class Level{
    constructor(level_id, canvas, ctx){
        this.level_id = level_id;
        this.canvas = canvas
        this.ctx = ctx;
        this.elements = []
        this.ground_center_tile = new Image()
        this.ground_left_tile = new Image()
        this.ground_right_tile = new Image()
        this.spike_tile = new Image()
        this.wall_tile = new Image()
        this.toggle = new Image()
        this.door_tile = new Image()
        this.stone_fragment_tile = new Image()

        this.button_tile_off = new Image();
        this.button_tile_on = new Image();
        
        this.ground_center_tile.src = "./contents/images/tiles/ground_center.png"
        this.ground_left_tile.src = "./contents/images/tiles/ground_left.png"
        this.ground_right_tile.src = "./contents/images/tiles/ground_right.png"
        this.spike_tile.src = "./contents/images/tiles/spike.png"
        this.wall_tile.src = "./contents/images/tiles/wall.png"
        this.button_tile_off.src = "./contents/images/tiles/button_off_state.png"
        this.button_tile_on.src = "./contents/images/tiles/button_on_state.png"
        this.toggle.src = "./contents/images/tiles/toggle.png"
        this.door_tile.src = "./contents/images/tiles/door.png"
        this.stone_fragment_tile.src = "./contents/images/tiles/fragment.png"
    }

    async init(){
        const level_data = await fetchLevelById(this.level_id)
        this.elements = level_data.elements
        this.width = level_data.width
        this.height = level_data.height
        this.player_1 = level_data.player_1
        this.player_2 = level_data.player_2
        this.background_starting_color = level_data.background_starting_color
    }

    openDoor(door_id, player_color){
        const door_exists = this.elements.some((element) =>
            element.type === "door" &&
            element.id === door_id &&
            (!element.player || element.player === player_color)
        )
        if (!door_exists){
            return false
        }

        // filter out the opened door from the list
        this.elements = this.elements.filter((element) =>
            !(element.type === "door" && element.id === door_id && (!element.player || element.player === player_color))
        )
        return true
    }
    


    draw(tick){
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.webkitImageSmoothingEnabled = false;
        this.ctx.mozImageSmoothingEnabled = false;

        const element_width = this.canvas.width / this.width
        const element_height = this.canvas.height / this.height

        for (const element of this.elements){
            const x = (element.location.x - 1) * element_width
            const y = (element.location.y - 1) * element_height

            switch(element.type){
                case "ground":
                    this.ctx.drawImage(this.ground_center_tile, x, y, element_width, element_height);
                    break;
                case "ground_left":
                    this.ctx.drawImage(this.ground_left_tile, x, y, element_width, element_height)
                    break;
                case "ground_right":
                    this.ctx.drawImage(this.ground_right_tile, x, y, element_width, element_height)
                    break;
                case "wall":
                    this.ctx.drawImage(this.wall_tile, x, y, element_width, element_height)
                    break;
                case "spike":
                    this.ctx.drawImage(this.spike_tile, x, y, element_width, element_height);
                    break;
                case "door":
                    this.#drawDoor(x, y, element_width, element_height)
                    break;
                case "button":
                    this.#drawButton(x, y, element_width, element_height)
                    break;
                case "toggle-button":
                    this.#drawToggleButton(x, y, element_width, element_height)
                    break;
                case "stone_fragment":
                    this.#drawStoneFragment(x, y, element_width, element_height, tick)
                    break;
            }
        }
    }

    #drawDoor(x, y, element_width, element_height){
        const door_height = element_height * 2
        this.ctx.drawImage(this.door_tile, x, y, element_width, door_height)
    }

    #drawButton(x, y, element_width, element_height){
        const padding = element_width * 0.25
        const button_x = x + padding
        const button_y = y + padding
        const button_width = element_width - padding * 2
        const button_height = element_height - padding * 2

        this.ctx.drawImage(this.button_tile_off, button_x, button_y, button_width + 10, button_height + 10)
    }

    #drawToggleButton(x, y, element_width, element_height){
        const padding = element_width * 0.15
        const button_x = x + padding
        const button_y = y + padding
        const button_width = element_width - padding * 2
        const button_height = element_height - padding * 2

        this.ctx.drawImage(this.toggle, button_x, button_y, button_width, button_height)
    }

    #drawStoneFragment(x, y, element_width, element_height, tick){
        const padding = element_width * 0.15
        const stone_fragment_x = x + padding
        const stone_fragment_y = y + padding - Math.sin(tick / 10) * 2
        const stone_fragment_width = element_width - padding * 2
        const stone_fragment_height = element_height - padding * 2

        this.ctx.drawImage(this.stone_fragment_tile, stone_fragment_x, stone_fragment_y, stone_fragment_width, stone_fragment_height)
    }
}
