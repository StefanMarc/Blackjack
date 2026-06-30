//DECK CONSTRUCTION
const suits = ['H', 'S', 'D', 'C'];
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

function getDeck() {
    let deck = [];
    let suit = '';
    let rank = '';

    for (i = 0; i < 4; i++) {
        suit = suits[i];

        for (j = 0; j < ranks.length; j++) {
            rank = ranks[j];
            deck.push(rank + 'o' + suit)
        };
    };

    return deck
};

let deck = getDeck();


//CARD CONSTRUCTION + CARDS INITIALIZATION
let playerCards = [];
let dealerCards = [];

class Card {
    constructor(cardString) {
        const parts = cardString.split('o');

        this.rank = parts[0];
        this.suit = parts[1];

        this.visibility = true;
        this.src = getCardImgSrc(this.rank, this.suit);
    };

    get value() {
        if (this.rank === 'J' || this.rank === 'Q' || this.rank === 'K') {
            return 10;
        } else if (this.rank === 'A') {
            return 11;
        } else {
            return parseInt(this.rank);
        }
    }
};


//FUNCTIONS
//takes a card from the deck
function getCard(deck) {
    if (deck.length === 0) {
        console.log('The deck is empty!');

        return null;
    }

    let index = Math.floor(Math.random() * deck.length);
    return new Card(deck.splice(index, 1)[0]);
};

//deals two cards to the player and dealer
function deal(deck) {
    playerCards = [];
    dealerCards = [];

    for (i = 0; i < 2; i++) {
        playerCards.push(getCard(deck));
        dealerCards.push(getCard(deck));
    };

    dealerCards[1].visibility = false;                                      //hide dealer's 2nd card from getScore()
};

//calculates the score of cards + ace logic
function getScore(cards) {
    let score = 0;
    let aces = 0;

    for (let card of cards) {
        if (card.visibility === true) {
            score += card.value;

            if (card.rank === 'A') {
                aces++;
            }
        }
    }

    while (score > 21 && aces > 0) {
        score -= 10;
        aces--; 
    }

    return score
}

//helper function setting the img src to the corresponding png path 
function getCardImgSrc(rank, suit) {
    const suitIndex = suits.indexOf(suit);
    const rankIndex = ranks.indexOf(rank);

    const optNumber = 2 + (suitIndex * 13) + rankIndex;                     //optNumber used for img src, format: 8BitDeck_optX
    return `./BalatroCards/8BitDeck_opt${optNumber}.png`;
};

//creates a new img element (to display new Card) and appends to dealer/playerHand
function addCardToHand(hand, card) {
    const img = document.createElement('img');
    img.src = './BalatroCards/Deck_Back.png';
    img.width = 132;
    img.height = 174;

    hand.appendChild(img);
}


//VISUALIZATION FUNCTIONS
const playerHand = document.querySelector('.playerHand');
const dealerHand = document.querySelector('.dealerHand');
const playerScoreElement = document.getElementById('playerScoreElement');
const dealerScoreElement = document.getElementById('dealerScoreElement');
const gameResult = document.getElementById('gameResult');

//set img src to png path
function visualizeCards(container, cards) {
    const images = container.querySelectorAll('img');

    images.forEach((img, index) => {
        if (cards[index] && cards[index].visibility === true) {             //checks whether there is a card at index
            img.src = cards[index].src;
        }
    });
}

function visualizeScore(el, score) {
    if (score < 21) {
        el.innerHTML = score;
        el.style.color = 'white';
    } else if (score === 21) {
        el.innerHTML = 'Blackjack!';
        el.style.color = 'green';

        dealHit.style.visibility = 'hidden';
        pass.style.visibility = 'hidden';

        displayResult();
    } else {
        el.innerHTML = score;
        el.style.color = 'red';

        dealHit.style.visibility = 'hidden';
        pass.style.visibility = 'hidden';

        displayResult();
    } 
}

function displayResult() {
    if (getScore(playerCards) > 21) {
        gameResult.innerHTML = 'The house wins.';
    } else if (getScore(playerCards) > getScore(dealerCards)) {
        gameResult.innerHTML = 'You win!';
    } else if (getScore(playerCards) === getScore(dealerCards)) {
        gameResult.innerHTML = 'Push.'
    } else if (getScore(dealerCards) > 21) {
        gameResult.innerHTML = 'You win!';
    } else {
        gameResult.innerHTML = 'The house wins.';
    }
}


//ASYNC FUNCTIONS
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function drawPlayerCard() {
    const card = getCard(deck);

    if (!card) {
        dealHit.style.visibility = 'hidden';
        return;
    }

    playerCards.push(card);
    addCardToHand(playerHand, card);

    await wait(1000);

    visualizeCards(playerHand, playerCards);
    visualizeScore(playerScoreElement, getScore(playerCards));
}

async function updateVisuals() {
    await wait(1000);

    visualizeCards(playerHand, playerCards);
    visualizeCards(dealerHand, dealerCards);
    visualizeScore(playerScoreElement, getScore(playerCards));
    visualizeScore(dealerScoreElement, getScore(dealerCards));
}

async function playDealerTurn() {
    dealerCards[1].visibility = true;

    visualizeCards(dealerHand, dealerCards);
    visualizeScore(dealerScoreElement, getScore(dealerCards));

    while (getScore(dealerCards) < 17) {
        if (getScore(dealerCards) === 16 && getScore(playerCards) === 16) {
            break;
        } else {
            await wait(1000);

            const card = getCard(deck);
            if (!card) break;

            dealerCards.push(card);
            addCardToHand(dealerHand, card);

            await wait(1000);

            visualizeCards(dealerHand, dealerCards);
            visualizeScore(dealerScoreElement, getScore(dealerCards));
        }
        
    }
    displayResult();
}


//EVENTLISTENER FUNCTIONS
const dealHit = document.getElementById('dealHit');
const pass = document.getElementById('pass');

//DEAL/HIT BUTTON
dealHit.addEventListener('click', () => {
    if (dealHit.innerHTML === 'Delen') {
        deal(deck);

        playerHand.style.visibility = 'visible';
        dealerHand.style.visibility = 'visible';
        dealHit.innerHTML = 'Hit';
        
        updateVisuals();

    } else if (dealHit.innerHTML === 'Hit') {
        drawPlayerCard();
    }
});


//PASS BUTTON
pass.addEventListener('click', () => {
    dealHit.style.visibility = 'hidden';                                //no further inputs required
    pass.style.visibility = 'hidden';                                   //no further inputs required

    playDealerTurn();
})
