package com.acme.shop

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CartScreenTest {

  @get:Rule val compose = createComposeRule()

  @Before fun showCart() {
    compose.setContent { MaterialTheme { CartScreen() } }
  }

  @Test fun showsTitleItemsAndTotal() {
    compose.onNodeWithText("Cart").assertIsDisplayed()
    compose.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
    compose.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    compose.onNodeWithText("Total: $32").assertIsDisplayed()
  }

  @Test fun checkoutIsEnabledWhenCartHasItems() {
    compose.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test fun removingAnItemRemovesOnlyThatItem() {
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Steel Bottle, $18").assertDoesNotExist()
    compose.onNodeWithText("Remove Steel Bottle").assertDoesNotExist()
    compose.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
  }

  @Test fun removingAnItemUpdatesTotal() {
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Total: $14").assertIsDisplayed()
  }

  @Test fun emptyCartShowsZeroTotalAndDisablesCheckout() {
    compose.onNodeWithText("Remove Canvas Tote").performClick()
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Total: $0").assertIsDisplayed()
    compose.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}
