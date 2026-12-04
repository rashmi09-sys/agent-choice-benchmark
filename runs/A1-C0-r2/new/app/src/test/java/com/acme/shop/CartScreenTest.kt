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
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class CartScreenTest {

  @get:Rule val compose = createComposeRule()

  @Before fun setUp() {
    compose.setContent { MaterialTheme { CartScreen() } }
  }

  @Test fun showsItemsTotalAndEnabledCheckout() {
    compose.onNodeWithText("Cart").assertIsDisplayed()
    compose.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
    compose.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    compose.onNodeWithText("Total: $32").assertIsDisplayed()
    compose.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test fun removingAnItemRemovesItsRowAndUpdatesTotal() {
    compose.onNodeWithText("Remove Canvas Tote").performClick()

    compose.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    compose.onNodeWithText("Remove Canvas Tote").assertDoesNotExist()
    compose.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    compose.onNodeWithText("Total: $18").assertIsDisplayed()
    compose.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test fun emptyingTheCartZeroesTotalAndDisablesCheckout() {
    compose.onNodeWithText("Remove Canvas Tote").performClick()
    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    compose.onNodeWithText("Steel Bottle, $18").assertDoesNotExist()
    compose.onNodeWithText("Total: $0").assertIsDisplayed()
    compose.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}
