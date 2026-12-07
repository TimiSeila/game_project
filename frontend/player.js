export class Player{
    constructor(x, y, controls, isActive, ctx, canvas, width, height){
        this.controls = controls
        this.isActive = isActive
        this.ctx = ctx
        this.canvas = canvas
        this.width = width
        this.height = 2 * height
        this.speedX = 0
        this.speedY = 0
        this.gravity = 0.5
        this.gravityMultiplier = 0
        this.x = x * width
        this.y = y * height
        this.spawn_x = this.x
        this.spawn_y = this.y
        this.left = false
        this.right = false
        this.up = false
        this.isJumping = false
        this.interact = false
        this.color = controls.color ?? "white" // black or white, used for buttons and doors

        this.idle_frame = new Image()
        this.running_frames_right = [
            new Image(),
            new Image(),
            new Image(),
            new Image()
        ]
        this.running_frames_left = [
            new Image(),
            new Image(),
            new Image(),
            new Image()
        ]

        this.interact_sprite = new Image()
        this.interact_pressed_sprite = new Image()
        this.interact_sprite.src = this.controls.interact === "KeyE" ? "./contents/images/tiles/e_button.png" : "./contents/images/tiles/enter.png"
        this.interact_pressed_sprite.src = this.controls.interact === "KeyE" ? "./contents/images/tiles/e_button_pressed.png" : "./contents/images/tiles/enter_pressed.png"
        this.interact_sprite_pressed = false
        this.able_to_interact = false

        this.controls_sprite = new Image()
        this.controls_sprite.src = this.controls.up === "KeyW" ? "./contents/images/tiles/wasd.png" : "./contents/images/tiles/arrows.png"
        this.controls_sprite_hidden = false

        this.idle_frame.src = `./contents/images/stickmen/${this.color}.png`
        this.running_frames_right[0].src = `./contents/images/running_animation/right/${this.color}0.png`
        this.running_frames_right[1].src = `./contents/images/running_animation/right/${this.color}1.png`
        this.running_frames_right[2].src = `./contents/images/running_animation/right/${this.color}2.png`
        this.running_frames_right[3].src = `./contents/images/running_animation/right/${this.color}3.png`

        this.running_frames_left[0].src = `./contents/images/running_animation/left/${this.color}0.png`
        this.running_frames_left[1].src = `./contents/images/running_animation/left/${this.color}1.png`
        this.running_frames_left[2].src = `./contents/images/running_animation/left/${this.color}2.png`
        this.running_frames_left[3].src = `./contents/images/running_animation/left/${this.color}3.png`
        this.current_frame_index = 0

        this.#addKeyboardListeners()
    }

    #addKeyboardListeners(){
        document.addEventListener("keydown", (e) => {
            switch(e.code){
                case this.controls.left:
                    this.left = true
                    this.controls_sprite_hidden = true
                    break;
                case this.controls.right:
                    this.right = true
                    this.controls_sprite_hidden = true
                    break;
                case this.controls.up:
                    this.up = true
                    this.controls_sprite_hidden = true
                    break;
                case this.controls.interact:
                    this.interact = true
                    break;
            }
        })

        document.addEventListener("keyup", (e) => {
            switch(e.code){
                case this.controls.left:
                    this.left = false
                    break;
                case this.controls.right:
                    this.right = false
                    break;
                case this.controls.up:
                    this.up = false
                    break;
                case this.controls.interact:
                    this.interact = false
                    break;
            }
        })
    }

    draw(tick){
        if (!this.isActive){
            return;
        }

        if(this.speedX > 0){
            if (tick % 8 == 0){
                if (this.current_frame_index === this.running_frames_right.length - 1){
                    this.current_frame_index = 0
                }else{
                    this.current_frame_index++
                }
            }
            this.ctx.drawImage(this.running_frames_right[this.current_frame_index], this.x, this.y, this.width, this.height)
        }

        if(this.speedX < 0) {
             if (tick % 8 == 0){
                if (this.current_frame_index === this.running_frames_left.length - 1){
                    this.current_frame_index = 0
                }else{
                    this.current_frame_index++
                }
            }
            this.ctx.drawImage(this.running_frames_left[this.current_frame_index], this.x, this.y, this.width, this.height)
        }

        if(this.speedX === 0){
            this.ctx.drawImage(this.idle_frame, this.x, this.y, this.width, this.height)
        }

        if(!this.controls_sprite_hidden){
            this.ctx.drawImage(this.controls_sprite, this.x - this.width, this.y - this.width * 1.2, this.width * 3, this.width)
        }

        if (this.able_to_interact && this.controls_sprite_hidden){
            if(tick % 32 == 0 && tick !== 0){
                console.log("changing")
                this.interact_sprite_pressed = !this.interact_sprite_pressed
            }

            if(this.interact_sprite_pressed){
                this.ctx.drawImage(this.interact_pressed_sprite, this.x, this.y - this.width * 1.2, this.width, this.width)
            }else{
                this.ctx.drawImage(this.interact_sprite, this.x, this.y - this.width * 1.2, this.width, this.width)
            }
        }
    }


    updateMovement(level_elements, level_width, level_height, open_door, toggle_game_state, on_death, finish_level){
        //if player == false, then skip
        if (!this.isActive){
            return;
        }

        this.able_to_interact = false

        let blocked_right = false
        let blocked_left = false
        let blocked_top = false
        let blocked_bottom = false

        const cell_width = this.canvas.width / level_width
        const cell_height = this.canvas.height / level_height

        let player_left = this.x
        let player_right = this.x + this.width
        let player_top = this.y
        let player_bottom = this.y + this.height

        if (player_left < 0){
            this.x = 0
        }
        if (player_right > this.canvas.width){
            this.x = this.canvas.width - this.width
        }

        for (const element of level_elements){
            const element_width = cell_width
            const element_height = cell_height * (element.type === "door" ? 2 : 1)

            const element_left = (element.location.x - 1) * cell_width
            const element_right = element_left + element_width
            const element_top = (element.location.y - 1) * cell_height
            const element_bottom = element_top + element_height

            if (
                player_right > element_left &&
                player_left < element_right &&
                player_bottom > element_top &&
                player_top < element_bottom
            ){
                if (element.type === "button"){
                    this.able_to_interact = true
                    if (this.interact && this.color === element.player){
                        open_door(element.door_id, this.color)
                    }
                    continue;
                }
                if (element.type === "toggle-button"){
                    this.able_to_interact = true
                    if (this.interact){
                        toggle_game_state()
                    }
                    continue;
                }
                if (element.type === "spike"){
                    on_death?.(this)
                    continue; 
                }
                if (element.type === "stone_fragment"){
                    finish_level()
                    continue
                }
                const distance_x = (element_left + element_right) / 2 - (player_left + player_right) / 2
                const distance_y = (element_top + element_bottom) / 2 - (player_top + player_bottom) / 2

                const overlap_x = (this.width + element_width) / 2 - Math.abs(distance_x);
                const overlap_y = (this.height + element_height) / 2 - Math.abs(distance_y);

                if (overlap_x < overlap_y) {
                    if (distance_x > 0) {
                        blocked_right = true
                        this.x = element_left - this.width
                    }else{
                        blocked_left = true
                        this.x = element_right
                    }

                    player_left = this.x
                    player_right = this.x + this.width

                }else{
                    if (distance_y > 0) {
                        blocked_bottom = true
                        this.y = element_top - this.height
                    }else{
                        blocked_top = true
                        this.y = element_bottom
                    }
                    player_top = this.y
                    player_bottom = this.y + this.height
                }
            }

        }

        this.speedY = 0
        if(!this.left && !this.right) {this.speedX = 0}
        if (this.left && !blocked_left) {this.speedX = -5}
        if (this.right && !blocked_right) {this.speedX = 5}

        this.x += this.speedX / (level_width / 32)

        if(!blocked_bottom){
            this.gravityMultiplier += this.gravity
            this.y += this.speedY + this.gravityMultiplier / (level_height / 18);
        }else{
            this.gravityMultiplier = 0
        }

        if (this.up && !blocked_top && blocked_bottom) {this.#jump()}

        if (this.gravityMultiplier > 12) {
            this.gravityMultiplier = 12
        }
    }

    respawn(){
        this.x = this.spawn_x
        this.y = this.spawn_y
        this.speedX = 0
        this.speedY = 0
        this.gravityMultiplier = 0
        this.isJumping = false
    }

    #jump(){
        this.isJumping = true
        this.gravityMultiplier = -12
        this.speedY = -8  // Setting a low Y axis value, so that it results in a reasonable looking jump.
        this.gravityMultiplier += this.gravity
        this.y += this.speedY + this.gravityMultiplier;
    }
}
