const cardObjectDefinitions = [
    { id: 1, imagePath: "10-D.png" },
    { id: 2, imagePath: "5-H.png" },
    { id: 3, imagePath: "2-C.png" },
    { id: 4, imagePath: "A-S.png" }
]

const aceId = 4

const cardBackImagePath = "card-back-Red.png"

let cards = []

const cardContainerElement = document.querySelector(".card-container")


const collapsedGridAreaTemplate = '"a a" "a a"'
const cardCollectionCellClass = ".card-pos-a"

const numCards = cardObjectDefinitions.length

let cardPositions = []

let gameInProgress = false
let shufflingCards = false
let cardsRevealed = false

const currentGameStatusElement = document.querySelector(".current-game-status")
const scoreContainerElement = document.querySelector(".header-score-container")
const scoreElement = document.querySelector(".score")

const roundContainerElement = document.querySelector(".header-round-container")
const roundElement = document.querySelector(".round")

const startButtonElement = document.querySelector(".start-game")

const primaryColor = "black"
const winColor = "yellowgreen"
const loseColor = "red"

let roundNumber = 0
const maxRounds = 4
let score = 0


loadGame()

function gameOver() {
    gameInProgress = false

    updateStatusElement(scoreElement, "block", primaryColor, `Final Score <span class="badge">${score}</span>`)
    updateStatusElement(roundContainerElement, "none")

    updateStatusElement(currentGameStatusElement, "block", primaryColor, `Game over! Click the button below to play again!`)

    updateStatusElement(startButtonElement, "block")
    startButtonElement.disabled = false
}

function endRound() {
    setTimeout(() => {
        if (roundNumber == maxRounds) {
            gameOver()
            return
        }

        startNewRound()
    }, 3000)
}

function chooseCard(card) {
    if (canChooseCard()) {
        cardsRevealed = true

        evaluateChosenCard(card)

        flipCard(card, false)

        setTimeout(() => {
            flipCards(false)

            endRound()
        }, 3000)
    }
}

function calculateScoreToAdd(roundNumber) {
    const scores = [100, 50, 25, 10]
    return scores[roundNumber - 1]
}

function calculateScore() {
    const scoreToAdd = calculateScoreToAdd(roundNumber)
    score += scoreToAdd
}

function updateScore() {
    calculateScore()
    updateStatusElement(scoreElement, "block", primaryColor, `Score <span class="badge">${score}</span>`)
}

function updateStatusElement(element, display, color, innerHTML) {
    element.style.display = display

    if (arguments.length > 2) {
        element.style.color = color
        element.innerHTML = innerHTML
    }
}

function outputChoiceFeedback(correct) {
    if (correct) {
        updateStatusElement(currentGameStatusElement, "block", winColor, "You hit the Ace. Well done!")
    }
    else {
        updateStatusElement(currentGameStatusElement, "block", loseColor, "You missed the Ace.")
    }
}

function evaluateChosenCard(card) {
    if (card.id == aceId) {
        updateScore()
        outputChoiceFeedback(true)
    } else {
        outputChoiceFeedback(false)
    }
}


function canChooseCard() {
    return gameInProgress == true && !shufflingCards && !cardsRevealed
}

function loadGame() {
    createCards()

    cards = document.querySelectorAll(".card")

    updateStatusElement(roundContainerElement, "none")
    updateStatusElement(scoreContainerElement, "none")
}

function startGame() {
    startButtonElement.disabled = true
    updateStatusElement(startButtonElement, "none")
    initializeNewGame()
    startNewRound()
}

function initializeNewGame() {
    score = 0
    roundNumber = 0

    shufflingCards = false

    updateStatusElement(scoreContainerElement, "flex")
    updateStatusElement(roundContainerElement, "flex")

    updateStatusElement(scoreElement, "block", primaryColor, `Score <span class="badge">${score}</span>`)
    updateStatusElement(roundElement, "block", primaryColor, `Round <span class="badge">${roundNumber}</span>`)
}

function startNewRound() {
    initializeNewRound()
    animateCollectCards()
    collectCards()
    flipCards(true)
    shuffleCards()
}

function initializeNewRound() {
    roundNumber++

    gameInProgress = true
    shufflingCards = true
    cardsRevealed = false

    updateStatusElement(currentGameStatusElement, "block", primaryColor, "Shuffling cards...")
    updateStatusElement(roundElement, "block", primaryColor, `Round <span class="badge">${roundNumber}</span>`)
}

function animateCollectCards() {
    cards.forEach((card, index) => {
        setTimeout(() => { }, index * 120)
        card.classList.toggle("animate-collect-cards")
    })
}

function collectCards() {
    transformGridArea(collapsedGridAreaTemplate)
    addCardsToGridAreaCell(cardCollectionCellClass)
}

function transformGridArea(areas) {
    cardContainerElement.style.gridTemplateAreas = areas
}

function addCardsToGridAreaCell(cellPositionClassName) {
    const cellPositionElement = document.querySelector(cellPositionClassName)

    cards.forEach((card, index) => {
        addChildElement(cellPositionElement, card)
    })
}


function flipCard(card, flipToBack) {
    const innerCardElement = card.querySelector(".card-inner")

    if (flipToBack) {
        innerCardElement.classList.add("flipped")
    } else {
        innerCardElement.classList.remove("flipped")
    }
}

function flipCards(flipToBack) {
    cards.forEach((card, index) => {
        setTimeout(() => {
            flipCard(card, flipToBack)
        }, index * 120)
    })
}

function shuffleCards() {
    let shuffleCount = 0
    const id = setInterval(shuffle, 12)

    function shuffle() {
        randomizeCardPositions()

        if (shuffleCount < 500) {
            shuffleCount++;
        }
        else {
            clearInterval(id)

            shufflingCards = false
            dealCards()

            updateStatusElement(currentGameStatusElement, "block", primaryColor, "Make your choice!")
        }
    }
}

function randomizeCardPositions() {
    const random1 = Math.floor(Math.random() * numCards) + 1
    const random2 = Math.floor(Math.random() * numCards) + 1
    const swaps = [random1, random2]
    const temp = cardPositions[random1 - 1]

    cardPositions[random1 - 1] = cardPositions[random2 - 1]
    cardPositions[random2 - 1] = temp
}

function dealCards() {
    addCardsToAppropriateGridCells()

    const areasTemplate = returnGridAreasMappedToCardPositions()

    transformGridArea(areasTemplate)
}

function returnGridAreasMappedToCardPositions() {
    const map = ["a", "b", "c", "d"]

    const firstRow =
        map[cardPositions[0] - 1] + " " +
        map[cardPositions[1] - 1]

    const secondRow =
        map[cardPositions[2] - 1] + " " +
        map[cardPositions[3] - 1]

    return `"${firstRow}" "${secondRow}"`
}

function addCardsToAppropriateGridCells() {
    cards.forEach((card) => {
        addCardToGridCell(card)
    })
}

function createCards() {
    cardObjectDefinitions.forEach((cardItem) => {
        createCard(cardItem)
    })
}

function createCard(cardItem) {
    // Create card div elements
    const cardElement = createElement("div")
    const cardInnerElement = createElement("div")
    const cardFrontElement = createElement("div")
    const cardBackElement = createElement("div")

    // Create front and back image elements
    const frontImageElement = createElement("img")
    const backImageElement = createElement("img")

    // Add classes and IDs to the card elements
    addClassToElement(cardElement, "card")
    addIdToElement(cardElement, cardItem.id)

    // Add classes to inner, front, and back elements
    addClassToElement(cardInnerElement, "card-inner")
    addClassToElement(cardFrontElement, "card-front")
    addClassToElement(cardBackElement, "card-back")

    // Set the source for the front and back images
    addSrcToImageElement(frontImageElement, cardItem.imagePath)
    addSrcToImageElement(backImageElement, cardBackImagePath)

    // Assign classes to the image elements
    addClassToElement(frontImageElement, "card-img")
    addClassToElement(backImageElement, "card-img")

    // Add front and back image element as a child to the back element
    addChildElement(cardBackElement, backImageElement)
    addChildElement(cardFrontElement, frontImageElement)

    // Add front and back elements as children to the inner element
    addChildElement(cardInnerElement, cardFrontElement)
    addChildElement(cardInnerElement, cardBackElement)

    // Add inner card element as a child to card element
    addChildElement(cardElement, cardInnerElement)

    // Add card element as a child to the appropriate grid cell
    addCardToGridCell(cardElement)

    // Put card initial position in array for shuffling
    initializeCardPositions(cardElement)

    // Add click event listener to card element
    attachCardClickEventListener(cardElement)
}

function attachCardClickEventListener(card) {
    card.addEventListener("click", () => chooseCard(card))
}

function initializeCardPositions(card) {
    cardPositions.push(card.id)
}

function createElement(elementType) {
    return document.createElement(elementType)
}

function addClassToElement(element, className) {
    element.classList.add(className)
}

function addIdToElement(element, id) {
    element.id = id
}

function addSrcToImageElement(imageElement, src) {
    imageElement.src = src
}

function addChildElement(parentElement, childElement) {
    parentElement.appendChild(childElement)
}

function addCardToGridCell(card) {
    const cardPositionClassName = mapCardIdToGridCell(card)
    const cardPositionElement = document.querySelector(cardPositionClassName)
    addChildElement(cardPositionElement, card)
}

function mapCardIdToGridCell(card) {
    if (card.id == 1) {
        return ".card-pos-a"
    } else if (card.id == 2) {
        return ".card-pos-b"
    } else if (card.id == 3) {
        return ".card-pos-c"
    } else if (card.id == 4) {
        return ".card-pos-d"
    }

}