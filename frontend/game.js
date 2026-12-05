/*
Javascript source file that handles the main game functionality.
Refer to the README for more info.
*/

import { Level } from "./level.js"
import { Player } from "./player.js"
import { Tick } from "./tick.js"

class Game{
    constructor(){
        this.canvas = document.getElementById("game_canvas")
        this.ctx = this.canvas.getContext("2d")
        this.canvas.width = window.innerHeight * 16 / 9
        this.canvas.height = window.innerHeight
        this.currentLevelIndex = 0
        this.tickSystem = new Tick()
        this.backgroundColor = "white"

        this.levels = [
            new Level(1, this.canvas, this.ctx),
            new Level(2, this.canvas, this.ctx),
            new Level(3, this.canvas, this.ctx)
        ]

        this.players = []
    }

    async init(){
        for (const level of this.levels){
            await level.init()
        }

        const level = this.levels[this.currentLevelIndex]

        this.players.push(new Player(level.player_1.x, level.player_1.y,{left: "KeyA", right: "KeyD", up: "KeyW", interact: "KeyE", interactLabel: "E", color: "black"},
            level.player_1.starts_active,
            this.ctx,
            this.canvas,
            this.canvas.width / this.levels[this.currentLevelIndex].width,
            this.canvas.height / this.levels[this.currentLevelIndex].height
        ))

        this.players.push(new Player(level.player_2.x, level.player_2.y,{left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", interact: "Enter", interactLabel: "ENTER", color: "white"},
            level.player_2.starts_active,
            this.ctx,
            this.canvas,
            this.canvas.width / this.levels[this.currentLevelIndex].width,
            this.canvas.height / this.levels[this.currentLevelIndex].height
        ))

        this.backgroundColor = level.background_starting_color
        console.log(this.players)

        this.tickSystem.onTick(() => {
            this.update()
            this.draw()
        })
    }

    draw(){
        this.ctx.fillStyle = this.backgroundColor
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
        this.levels[this.currentLevelIndex].draw()
        for (const player of this.players){
            player.draw(this.tickSystem.currentTick)
        }
    }

    update(){
        const level = this.levels[this.currentLevelIndex]

        for (const player of this.players){
            player.updateMovement(
                level.elements,
                level.width,
                level.height, 
                (door_id, player_color) => level.openDoor(door_id, player_color), 
                () => this.toggleGameState()
            )
        }
    }

    toggleGameState(){
        this.backgroundColor = this.backgroundColor === "white" ? "black" : "white"

        for(const player of this.players){
            player.isActive = !player.isActive
        }
        
        console.log("change state");
    }

    async nextLevel(){
        this.currentLevelIndex++;
    }
}

const game = new Game()
await game.init()

document.addEventListener("click", async() => await game.nextLevel())
