package com.acme.shop

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class CartScreenTest {
  @get:Rule val compose = createComposeRule()

  private val tote = "Canvas Tote, \$14"
  private val bottle = "Steel Bottle, \$18"

  @Before fun showCart() {
    compose.setContent { MaterialTheme { CartScreen() } }
  }

  @Test fun showsTitle() {
    compose.onNodeWithText("Cart").assertIsDisplayed()
  }

  @Test fun listsInitialItems() {
    compose.onNodeWithText(tote).assertIsDisplayed()
    compose.onNodeWithText(bottle).assertIsDisplayed()
  }

  @Test fun showsTotalOfAllItems() {
    compose.onNodeWithText("Total: \$32").assertIsDisplayed()
  }

  @Test fun checkoutIsEnabledWhenCartHasItems() {
    compose.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test fun removingAnItemRemovesOnlyThatItem() {
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText(bottle).assertDoesNotExist()
    compose.onNodeWithText("Remove Steel Bottle").assertDoesNotExist()
    compose.onNodeWithText(tote).assertIsDisplayed()
  }

  @Test fun removingAnItemUpdatesTotal() {
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Total: \$14").assertIsDisplayed()
  }

  @Test fun emptyCartShowsZeroTotal() {
    compose.onNodeWithText("Remove Canvas Tote").performClick()
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Total: \$0").assertIsDisplayed()
  }

  @Test fun checkoutIsDisabledWhenCartIsEmpty() {
    compose.onNodeWithText("Remove Canvas Tote").performClick()
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}
